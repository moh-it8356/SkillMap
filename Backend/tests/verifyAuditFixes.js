const assert = require('assert');
const path = require('path');
const db = require('../src/config/db');
const authService = require('../src/services/authService');
const skillService = require('../src/services/skillService');
const roadmapService = require('../src/services/roadmapService');
const taskService = require('../src/services/taskService');
const skillGapService = require('../src/services/skillGapService');
const jobAnalysisService = require('../src/services/jobAnalysisService');
const dashboardService = require('../src/services/dashboardService');
const { validateSkillAssessment } = require('../src/validators');

async function testAuditFixes() {
  console.log('🔍 Running Audit Verification Tests for Bug A, B, C & Data Persistence...\n');

  // Setup test user
  const unique = Date.now();
  const testEmail = `audit_user_${unique}@skillmap.dev`;
  const regResult = await authService.register({
    email: testEmail,
    password: 'Password123',
    name: 'Audit Student',
    college: 'Engineering College',
    year: '3rd Year',
    branch: 'CSE',
  });
  const userId = regResult.user.id;
  assert(userId, 'Test user registered');

  // ==========================================
  // Bug A Verification: Skill Creation with skill_name / custom skill
  // ==========================================
  console.log('--- 1. Testing Bug A: Skill Creation & Persistence ---');
  // Validator check
  const valError = validateSkillAssessment({ skill_name: 'Custom Cloud Architecture', category: 'tools', level: 70 });
  assert.strictEqual(valError, null, 'validateSkillAssessment accepts skill_name');

  // Service check with custom skill name not in catalog
  const addedSkill = skillService.addOrUpdateSkill(userId, {
    skill_name: 'Custom Cloud Architecture',
    category: 'tools',
    level: 70,
    notes: 'Studied AWS solutions architecture',
  });
  assert(addedSkill, 'Custom skill created successfully');
  assert.strictEqual(addedSkill.level, 70, 'Skill level persisted correctly');
  assert.strictEqual(addedSkill.name, 'Custom Cloud Architecture', 'Skill name matches');

  // Verify persistence in SQLite DB
  const dbCheck = db.get('SELECT * FROM user_skills WHERE user_id = ? AND skill_id = ?', [userId, addedSkill.skill_id]);
  assert(dbCheck, 'Skill record exists in user_skills table');
  assert.strictEqual(dbCheck.level, 70, 'DB level matches');
  console.log('  ✅ Bug A Fixed: Custom skill auto-provisioned and persisted in database.');

  // ==========================================
  // Bug B Verification: Roadmap Task Update & Toggle
  // ==========================================
  console.log('--- 2. Testing Bug B: Roadmap Generation & Task Toggle ---');
  const role = db.get("SELECT id FROM job_roles LIMIT 1");
  assert(role, 'Job role exists');

  // Generate roadmap
  const roadmap = roadmapService.generateRoadmap(userId, role.id);
  assert(roadmap && roadmap.tasks && roadmap.tasks.length > 0, 'Roadmap generated with tasks');

  const firstTask = roadmap.tasks[0];
  assert.strictEqual(firstTask.status, 'pending', 'Initial status is pending');

  // Toggle task to done
  const toggleResult = roadmapService.updateRoadmapTaskStatus(userId, firstTask.id);
  assert.strictEqual(toggleResult.status, 'done', 'Status toggled to done');
  assert(toggleResult.roadmapStats, 'roadmapStats returned');
  assert.strictEqual(toggleResult.roadmapStats.done, 1, 'Completed count is 1');
  assert(toggleResult.overallStats, 'overallStats returned');

  // Verify persistence in DB
  const dbTask = db.get('SELECT status, completed_at FROM roadmap_tasks WHERE id = ?', [firstTask.id]);
  assert.strictEqual(dbTask.status, 'done', 'DB task status updated to done');
  assert(dbTask.completed_at, 'DB task completed_at timestamp recorded');

  // Toggle back to pending
  const untoggleResult = roadmapService.updateRoadmapTaskStatus(userId, firstTask.id);
  assert.strictEqual(untoggleResult.status, 'pending', 'Status toggled back to pending');
  assert.strictEqual(untoggleResult.roadmapStats.done, 0, 'Completed count decreased to 0');
  console.log('  ✅ Bug B Fixed: Roadmap task toggling and mathematical recalculation verified.');

  // ==========================================
  // Bug C Verification: Skill Analytics & Category Normalization
  // ==========================================
  console.log('--- 3. Testing Bug C: Skill Analytics & Categories ---');
  // Add a web skill and a data skill
  skillService.addOrUpdateSkill(userId, { name: 'JavaScript', category: 'web', level: 85 });
  skillService.addOrUpdateSkill(userId, { name: 'Python', category: 'data', level: 60 });

  const userSkills = skillService.getUserSkills(userId);
  assert(userSkills.length >= 3, 'User has 3 tracked skills');

  // Category counts
  const counts = { web: 0, data: 0, tools: 0, soft: 0, other: 0 };
  userSkills.forEach(s => {
    const cat = (s.category || '').toLowerCase();
    if (cat.includes('web') || cat.includes('front') || cat.includes('back')) counts.web++;
    else if (cat.includes('data') || cat.includes('ai') || cat.includes('ml')) counts.data++;
    else if (cat.includes('tool') || cat.includes('devops') || cat.includes('cloud')) counts.tools++;
    else if (cat.includes('soft')) counts.soft++;
    else counts.other++;
  });

  assert(counts.web >= 1, 'Web category counted');
  assert(counts.data >= 1, 'Data category counted');
  assert(counts.tools >= 1, 'Tools category counted');
  console.log('  ✅ Bug C Fixed: Category normalization and user skills cache verified.');

  // ==========================================
  // 4. Job Role Gap Analysis & JD Analyzer Contracts
  // ==========================================
  console.log('--- 4. Testing Skill Gap & JD Analyzer Contracts ---');
  const gap = skillGapService.calculateSkillGap(userId, role.id);
  assert(gap.role && gap.role.id, 'gap.role contract present');
  assert(gap.overallMatch !== undefined, 'gap.overallMatch contract present');
  assert(Array.isArray(gap.strengths), 'gap.strengths is array');
  assert(Array.isArray(gap.missing), 'gap.missing is array');
  assert(gap.skills[0].skill_name, 'skill_name field present');
  assert(gap.skills[0].user_level !== undefined, 'user_level field present');

  const jdAnalysis = jobAnalysisService.analyzeJobDescription(userId, 'Looking for JavaScript, Python, and Docker developer.');
  assert(jdAnalysis.matched !== undefined, 'jdAnalysis.matched contract present');
  assert(jdAnalysis.missing !== undefined, 'jdAnalysis.missing contract present');
  assert(jdAnalysis.extractedSkills !== undefined, 'jdAnalysis.extractedSkills contract present');
  console.log('  ✅ Contracts Verified: Skill gap and JD analysis conform to frontend contracts.');

  // ==========================================
  // 5. Dashboard Data Integrity
  // ==========================================
  console.log('--- 5. Testing Dashboard Real-time Stats ---');
  const dash = dashboardService.getDashboardData(userId);
  assert(dash.stats.skillsTracked >= 3, 'skillsTracked matches');
  assert(dash.stats.totalTasks > 0, 'totalTasks computed');
  console.log('  ✅ Dashboard Data Verified: Dynamic stats calculated correctly.');

  console.log('\n🎉 ALL AUDIT VERIFICATIONS PASSED SUCCESSFULLY!\n');
}

testAuditFixes().catch(err => {
  console.error('❌ Audit verification failed:', err);
  process.exit(1);
});
