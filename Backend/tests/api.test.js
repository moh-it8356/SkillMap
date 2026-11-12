const request = require('supertest');
const app = require('../app');
const { getDb, closeDb } = require('../database/connection');

describe('SkillMap Full Backend API Test Suite', () => {
  let authToken = '';
  let userId = null;
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'Password123!';

  afterAll(() => {
    // Clean up test user
    if (userId) {
      try {
        const db = getDb();
        db.prepare('DELETE FROM users WHERE id = ?').run(userId);
      } catch (e) {}
    }
    closeDb();
  });

  // ==================== AUTHENTICATION ====================
  describe('Authentication APIs', () => {
    it('POST /api/auth/register should create a new user and return token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: testPassword,
          name: 'Test Student',
          college: 'Tech University',
          year: '3rd Year',
          branch: 'Computer Science',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('email', testEmail);
      expect(res.body.user).toHaveProperty('name', 'Test Student');
      authToken = res.body.token;
      userId = res.body.user.id;
    });

    it('POST /api/auth/register should reject duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: testPassword,
          name: 'Another User',
        });

      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('error');
    });

    it('POST /api/auth/login should authenticate valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe(testEmail);
    });

    it('POST /api/auth/login should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword!',
        });

      expect(res.status).toBe(401);
    });

    it('GET /api/auth/me should return current user profile', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toHaveProperty('name', 'Test Student');
    });

    it('PUT /api/auth/profile should update profile', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Student Name',
          college: 'Premier Institute of Tech',
          year: '4th Year',
          branch: 'Information Technology',
          bio: 'Aspiring Full Stack Engineer',
        });

      expect(res.status).toBe(200);
      expect(res.body.user.name).toBe('Updated Student Name');
      expect(res.body.user.year).toBe('4th Year');
    });
  });

  // ==================== SKILLS & ASSESSMENT ====================
  describe('Skills APIs', () => {
    it('GET /api/skills/catalog should return master skills', async () => {
      const res = await request(app).get('/api/skills/catalog');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.skills)).toBe(true);
      expect(res.body.skills.length).toBeGreaterThan(10);
    });

    it('POST /api/skills/user should add or update a skill assessment', async () => {
      const res = await request(app)
        .post('/api/skills/user')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          skill_name: 'JavaScript',
          level: 75,
          notes: 'Completed ES6 and async/await practice',
        });

      expect(res.status).toBe(200);
      expect(res.body.skill).toHaveProperty('name', 'JavaScript');
      expect(res.body.skill).toHaveProperty('level', 75);
    });

    it('GET /api/skills/user should list user assessed skills', async () => {
      const res = await request(app)
        .get('/api/skills/user')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.skills)).toBe(true);
      expect(res.body.skills.length).toBeGreaterThan(0);
      expect(res.body.skills[0].name).toBe('JavaScript');
    });

    it('GET /api/skills/:skillId/checklist should return curated checklist items', async () => {
      const res = await request(app)
        .get('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('HTML & CSS');
      expect(res.body.data.totalItems).toBe(8);
      expect(Array.isArray(res.body.data.checklist)).toBe(true);
      expect(res.body.data.checklist.length).toBe(8);
      expect(res.body.data.proficiency).toBe(0);
      expect(res.body.data.level).toBe('Beginner');
    });

    it('PUT /api/skills/:skillId/checklist should calculate proficiency across all milestone tiers', async () => {
      const getRes = await request(app)
        .get('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`);

      const items = getRes.body.data.checklist.map(i => i.id);
      expect(items.length).toBe(8);

      // Test 1: 0 completed out of 8 -> 0%, Beginner
      let putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: [] });
      expect(putRes.status).toBe(200);
      expect(putRes.body.data.proficiency).toBe(0);
      expect(putRes.body.data.level).toBe('Beginner');
      expect(putRes.body.data.completedItems).toBe(0);

      // Test 2: 2 completed out of 8 -> 25%, Beginner
      putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: items.slice(0, 2) });
      expect(putRes.body.data.proficiency).toBe(25);
      expect(putRes.body.data.level).toBe('Beginner');
      expect(putRes.body.data.completedItems).toBe(2);

      // Test 3: 4 completed out of 8 -> 50%, Intermediate
      putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: items.slice(0, 4) });
      expect(putRes.body.data.proficiency).toBe(50);
      expect(putRes.body.data.level).toBe('Intermediate');
      expect(putRes.body.data.completedItems).toBe(4);

      // Test 4: 6 completed out of 8 -> 75%, Intermediate
      putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: items.slice(0, 6) });
      expect(putRes.body.data.proficiency).toBe(75);
      expect(putRes.body.data.level).toBe('Intermediate');
      expect(putRes.body.data.completedItems).toBe(6);

      // Test 5: 7 completed out of 8 -> 88%, Advanced
      putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: items.slice(0, 7) });
      expect(putRes.body.data.proficiency).toBe(88);
      expect(putRes.body.data.level).toBe('Advanced');
      expect(putRes.body.data.completedItems).toBe(7);

      // Test 6: 8 completed out of 8 -> 100%, Advanced
      putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: items.slice(0, 8) });
      expect(putRes.body.data.proficiency).toBe(100);
      expect(putRes.body.data.level).toBe('Advanced');
      expect(putRes.body.data.completedItems).toBe(8);

      // Test 7: Uncheck one -> percentage & badge decrease correctly (from 8 to 7)
      putRes = await request(app)
        .put('/api/skills/html-css/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: items.slice(0, 4) });
      expect(putRes.body.data.proficiency).toBe(50);
      expect(putRes.body.data.level).toBe('Intermediate');

      // Verify user_skills table was updated with the new proficiency
      const userSkillsRes = await request(app)
        .get('/api/skills/user')
        .set('Authorization', `Bearer ${authToken}`);
      const htmlSkill = userSkillsRes.body.skills.find(s => s.name === 'HTML & CSS');
      expect(htmlSkill).toBeDefined();
      expect(htmlSkill.level).toBe(50);
    });

    it('PUT /api/skills/:skillId/checklist should maintain strict user isolation for checklist states', async () => {
      // Register user B
      const userBRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'userb.checklist@skillmap.dev',
          password: 'Password123',
          name: 'User B',
        });
      const userBToken = userBRes.body.token;

      // User A completes 2 items for JavaScript
      const jsItemsRes = await request(app)
        .get('/api/skills/javascript/checklist')
        .set('Authorization', `Bearer ${authToken}`);
      const jsItems = jsItemsRes.body.data.checklist.map(i => i.id);

      await request(app)
        .put('/api/skills/javascript/checklist')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ completedItemIds: jsItems.slice(0, 2) });

      // User B completes 6 items for JavaScript
      await request(app)
        .put('/api/skills/javascript/checklist')
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ completedItemIds: jsItems.slice(0, 6) });

      // Fetch User A's checklist -> should still be 2 completed (25%, Beginner)
      const userAChecklist = await request(app)
        .get('/api/skills/javascript/checklist')
        .set('Authorization', `Bearer ${authToken}`);
      expect(userAChecklist.body.data.completedItems).toBe(2);
      expect(userAChecklist.body.data.proficiency).toBe(25);
      expect(userAChecklist.body.data.level).toBe('Beginner');

      // Fetch User B's checklist -> should be 6 completed (75%, Intermediate)
      const userBChecklist = await request(app)
        .get('/api/skills/javascript/checklist')
        .set('Authorization', `Bearer ${userBToken}`);
      expect(userBChecklist.body.data.completedItems).toBe(6);
      expect(userBChecklist.body.data.proficiency).toBe(75);
      expect(userBChecklist.body.data.level).toBe('Intermediate');
    });

    it('GET /api/skills/:skillId/checklist should return unique, custom milestones for different skills', async () => {
      const pythonRes = await request(app)
        .get('/api/skills/python/checklist')
        .set('Authorization', `Bearer ${authToken}`);
      const dockerRes = await request(app)
        .get('/api/skills/docker/checklist')
        .set('Authorization', `Bearer ${authToken}`);

      expect(pythonRes.body.data.name).toBe('Python');
      expect(dockerRes.body.data.name).toBe('Docker');

      const pythonItemTexts = pythonRes.body.data.checklist.map(i => i.text);
      const dockerItemTexts = dockerRes.body.data.checklist.map(i => i.text);

      expect(pythonItemTexts.some(t => t.includes('comprehensions') || t.includes('Python'))).toBe(true);
      expect(dockerItemTexts.some(t => t.includes('Dockerfile') || t.includes('containers'))).toBe(true);

      // Verify no duplicate item IDs between the two skills
      const pythonItemIds = new Set(pythonRes.body.data.checklist.map(i => i.id));
      const hasIntersection = dockerRes.body.data.checklist.some(i => pythonItemIds.has(i.id));
      expect(hasIntersection).toBe(false);
    });
  });

  // ==================== JOB ROLES & GAP ANALYSIS ====================
  describe('Job Roles & Gap Analysis APIs', () => {
    let roleId = 1;

    it('GET /api/jobroles should return all job roles', async () => {
      const res = await request(app).get('/api/jobroles');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.roles)).toBe(true);
      expect(res.body.roles.length).toBeGreaterThan(0);
      roleId = res.body.roles[0].id;
    });

    it('GET /api/jobroles/:id/analysis should compute mathematical skill gap analysis', async () => {
      const res = await request(app)
        .get(`/api/jobroles/${roleId}/analysis`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('overallMatch');
      expect(typeof res.body.overallMatch).toBe('number');
      expect(res.body).toHaveProperty('skills');
      expect(res.body).toHaveProperty('strengths');
      expect(res.body).toHaveProperty('missing');
      expect(Array.isArray(res.body.skills)).toBe(true);
    });
  });

  // ==================== ROADMAP APIs ====================
  describe('Roadmap APIs', () => {
    it('POST /api/roadmap/generate should create a personalized roadmap', async () => {
      const res = await request(app)
        .post('/api/roadmap/generate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ job_role_id: 1 });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('roadmap');
      expect(Array.isArray(res.body.tasks)).toBe(true);
      expect(res.body.stats).toHaveProperty('total');
    });

    it('GET /api/roadmap should retrieve active roadmap and tasks', async () => {
      const res = await request(app)
        .get('/api/roadmap')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.roadmap).not.toBeNull();
      expect(Array.isArray(res.body.tasks)).toBe(true);

      if (res.body.tasks.length > 0) {
        const taskId = res.body.tasks[0].id;
        const patchRes = await request(app)
          .patch(`/api/roadmap/tasks/${taskId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ status: 'done' });

        expect(patchRes.status).toBe(200);
        expect(patchRes.body.task.status).toBe('done');
      }
    });
  });

  // ==================== TASKS APIs ====================
  describe('Tasks APIs', () => {
    let createdTaskId = null;

    it('POST /api/tasks should create a task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Complete LeetCode Daily Challenge',
          description: 'Two Pointers problem',
          due: 'today',
          priority: 'today',
        });

      expect(res.status).toBe(201);
      expect(res.body.task.name).toBe('Complete LeetCode Daily Challenge');
      createdTaskId = res.body.task.id;
    });

    it('GET /api/tasks should list user tasks and stats', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.tasks)).toBe(true);
      expect(res.body.stats.total).toBeGreaterThan(0);
    });

    it('PATCH /api/tasks/:id/toggle should toggle task status', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${createdTaskId}/toggle`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.task.completed).toBe(1);
    });
  });

  // ==================== DASHBOARD & PROGRESS ====================
  describe('Dashboard & Progress APIs', () => {
    it('GET /api/dashboard should return personalized stats', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.stats).toHaveProperty('skillsTracked');
      expect(res.body.stats).toHaveProperty('tasksCompleted');
      expect(res.body).toHaveProperty('topSkills');
    });

    it('GET /api/progress should return overall completion and achievements', async () => {
      const res = await request(app)
        .get('/api/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('overallProgress');
      expect(res.body).toHaveProperty('achievements');
      expect(Array.isArray(res.body.achievements)).toBe(true);
    });
  });

  // ==================== AUTOMATIC TASK-BASED PROGRESS TRACKING ====================
  describe('Automatic Task-Based Progress Tracking & Mathematical Integrity', () => {
    let secondAuthToken = '';
    let secondUserId = null;
    let targetTaskId = null;
    let initialDone = 0;
    let totalTasks = 0;

    beforeAll(async () => {
      // Register second user for authorization boundary testing
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: `second_${Date.now()}@example.com`,
          password: 'Password123!',
          name: 'Second Student',
        });
      secondAuthToken = res.body.token;
      secondUserId = res.body.user.id;
    });

    afterAll(() => {
      if (secondUserId) {
        try {
          const db = getDb();
          db.prepare('DELETE FROM users WHERE id = ?').run(secondUserId);
        } catch (e) {}
      }
    });

    it('should calculate roadmap progress using formula: (Completed Tasks / Total Tasks) * 100', async () => {
      const rmRes = await request(app)
        .get('/api/roadmap')
        .set('Authorization', `Bearer ${authToken}`);

      expect(rmRes.status).toBe(200);
      const { tasks, stats } = rmRes.body;
      expect(tasks.length).toBeGreaterThan(0);

      totalTasks = stats.total;
      initialDone = stats.done;
      targetTaskId = tasks[0].id;

      // Ensure target task starts as pending
      await request(app)
        .patch(`/api/roadmap/tasks/${targetTaskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'pending' });

      // Fetch fresh stats after resetting to pending
      const freshRes = await request(app)
        .get('/api/roadmap')
        .set('Authorization', `Bearer ${authToken}`);

      const pendingDone = freshRes.body.stats.done;
      const expectedPendingPercent = Math.round((pendingDone / totalTasks) * 100);
      expect(freshRes.body.stats.progressPercent).toBe(expectedPendingPercent);

      // 1. Mark task as completed -> Progress percentage must increase
      const completeRes = await request(app)
        .patch(`/api/roadmap/tasks/${targetTaskId}/toggle`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(completeRes.status).toBe(200);
      expect(completeRes.body.task.status).toBe('done');

      const expectedCompleteDone = pendingDone + 1;
      const expectedCompletePercent = Math.round((expectedCompleteDone / totalTasks) * 100);

      expect(completeRes.body.roadmapStats.done).toBe(expectedCompleteDone);
      expect(completeRes.body.roadmapStats.progressPercent).toBe(expectedCompletePercent);
      expect(completeRes.body.roadmapStats.progressPercent).toBeGreaterThanOrEqual(expectedPendingPercent);

      // 2. Mark task back to pending -> Progress percentage must decrease accordingly
      const reopenRes = await request(app)
        .patch(`/api/roadmap/tasks/${targetTaskId}/toggle`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(reopenRes.status).toBe(200);
      expect(reopenRes.body.task.status).toBe('pending');
      expect(reopenRes.body.roadmapStats.done).toBe(pendingDone);
      expect(reopenRes.body.roadmapStats.progressPercent).toBe(expectedPendingPercent);
    });

    it('should prevent unauthorized users from modifying another user’s roadmap task', async () => {
      const res = await request(app)
        .patch(`/api/roadmap/tasks/${targetTaskId}/toggle`)
        .set('Authorization', `Bearer ${secondAuthToken}`);

      expect(res.status).toBe(404);
      expect(res.body.error).toMatch(/not found or unauthorized/i);
    });

    it('should reflect accurate task progress in dashboard and progress endpoints', async () => {
      const dashRes = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${authToken}`);

      expect(dashRes.status).toBe(200);
      expect(dashRes.body.stats).toHaveProperty('overallProgress');
      expect(dashRes.body.stats).toHaveProperty('tasksCompleted');
      expect(dashRes.body.stats).toHaveProperty('totalTasks');

      const progRes = await request(app)
        .get('/api/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(progRes.status).toBe(200);
      expect(progRes.body).toHaveProperty('overallProgress');
      expect(progRes.body.overallProgress).toBe(dashRes.body.stats.overallProgress);
    });
  });
});
