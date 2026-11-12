const bcrypt = require('bcryptjs');
const db = require('../src/config/db');
const { runMigration } = require('../migrations/migrate');

async function runSeed() {
  console.log('🌱 Starting SkillMap database seed process...');

  // Ensure migrations and master catalog are up to date
  runMigration();

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Password123', salt);

  // 1. SEED JOB ROLES
  console.log('💼 Seeding standard industry job roles...');
  const sampleJobRoles = [
    { title: 'Full Stack Developer', category: 'Software Engineering', desc: 'Designs, develops, and deploys scalable client-side and server-side web applications.' },
    { title: 'Frontend Developer', category: 'Web Development', desc: 'Crafts rich, interactive, and accessible user interfaces and web applications.' },
    { title: 'Backend Developer', category: 'Software Engineering', desc: 'Engineers robust APIs, business logic, microservices, and high-performance database architectures.' },
    { title: 'Data Scientist', category: 'Data & AI', desc: 'Extracts actionable business insights, trains machine learning models, and creates predictive pipelines.' },
    { title: 'DevOps & Cloud Engineer', category: 'Infrastructure', desc: 'Automates CI/CD pipelines, container orchestration, monitoring, and cloud reliability.' },
    { title: 'Mobile App Developer', category: 'Mobile', desc: 'Builds cross-platform or native Android and iOS mobile applications.' },
    { title: 'Machine Learning Engineer', category: 'Data & AI', desc: 'Productionizes deep learning models, LLMs, and real-time inference services.' },
  ];

  sampleJobRoles.forEach(r => {
    const exists = db.get('SELECT id FROM job_roles WHERE title = ?', [r.title]);
    if (!exists) {
      db.run('INSERT INTO job_roles (title, category, description) VALUES (?, ?, ?)', [r.title, r.category, r.desc]);
    }
  });

  // Map job role skills
  const roleSkillMappings = {
    'Full Stack Developer': [
      ['HTML & CSS', 85, 1.2], ['JavaScript', 85, 1.5], ['React.js', 80, 1.4],
      ['Node.js', 75, 1.4], ['Express.js', 75, 1.2], ['SQL', 70, 1.2],
      ['Git & GitHub', 80, 1.0], ['REST APIs', 85, 1.3], ['Docker', 60, 1.0], ['Python', 60, 0.9]
    ],
    'Frontend Developer': [
      ['HTML & CSS', 90, 1.5], ['JavaScript', 90, 1.5], ['React.js', 85, 1.5],
      ['TypeScript', 75, 1.2], ['Git & GitHub', 80, 1.0], ['REST APIs', 80, 1.1]
    ],
    'Backend Developer': [
      ['Node.js', 85, 1.5], ['Express.js', 80, 1.3], ['SQL', 85, 1.4],
      ['PostgreSQL', 80, 1.3], ['REST APIs', 90, 1.5], ['Docker', 70, 1.1], ['Git & GitHub', 80, 1.0]
    ],
  };

  for (const [roleTitle, reqs] of Object.entries(roleSkillMappings)) {
    const role = db.get('SELECT id FROM job_roles WHERE title = ?', [roleTitle]);
    if (role) {
      for (const [skillName, reqLevel, weight] of reqs) {
        const skill = db.get('SELECT id FROM skills WHERE LOWER(name) = LOWER(?)', [skillName]);
        if (skill) {
          const exists = db.get('SELECT id FROM job_role_skills WHERE job_role_id = ? AND skill_id = ?', [role.id, skill.id]);
          if (!exists) {
            db.run('INSERT INTO job_role_skills (job_role_id, skill_id, required_level, weight) VALUES (?, ?, ?, ?)', [
              role.id, skill.id, reqLevel, weight
            ]);
          }
        }
      }
    }
  }

  // 2. SEED USERS
  console.log('👤 Seeding demo user profiles...');
  const usersToSeed = [
    {
      email: 'student@skillmap.dev',
      name: 'Alex Rivera',
      college: 'MIT Institute of Technology',
      year: 'Final Year (4th)',
      branch: 'Computer Science & Engineering',
      bio: 'Aspiring Full-Stack Software Engineer passionate about React, Node.js, and cloud systems.',
      role: 'student',
    },
    {
      email: 'mohit@skillmap.dev',
      name: 'Mohit R',
      college: 'Tech University',
      year: 'B.Tech 2nd Year',
      branch: 'Computer Science & Engineering',
      bio: 'Enthusiastic web developer learning React, full-stack architectures, and algorithms.',
      role: 'student',
    },
    {
      email: 'sarah.data@skillmap.dev',
      name: 'Sarah Chen',
      college: 'Stanford Online / Data Academy',
      year: '3rd Year',
      branch: 'Data Science & Information Systems',
      bio: 'Data science student focused on predictive modeling, SQL analytics, and visualization.',
      role: 'student',
    },
  ];

  for (const u of usersToSeed) {
    let existing = db.get('SELECT id FROM users WHERE email = ?', [u.email]);
    if (!existing) {
      db.run(`
        INSERT INTO users (email, password_hash, name, college, year, branch, bio, role)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [u.email, passwordHash, u.name, u.college, u.year, u.branch, u.bio, u.role]);
    }
  }

  // 3. SEED USER SKILLS, CHECKLISTS, ROADMAPS, AND TASKS FOR MOHIT AND ALEX
  const targetUsers = [
    { email: 'student@skillmap.dev', name: 'Alex Rivera' },
    { email: 'mohit@skillmap.dev', name: 'Mohit R' },
  ];

  for (const target of targetUsers) {
    const user = db.get('SELECT id FROM users WHERE email = ?', [target.email]);
    if (!user) continue;
    const userId = user.id;

    console.log(`🎯 Populating full interactive data for ${target.name} (ID: ${userId})...`);

    // Skills
    const userSkillsData = [
      { name: 'HTML & CSS', level: 85, itemsToComplete: 5 },
      { name: 'JavaScript', level: 80, itemsToComplete: 5 },
      { name: 'React.js', level: 75, itemsToComplete: 4 },
      { name: 'Git & GitHub', level: 75, itemsToComplete: 4 },
      { name: 'REST APIs', level: 75, itemsToComplete: 4 },
      { name: 'Node.js', level: 70, itemsToComplete: 4 },
      { name: 'Express.js', level: 65, itemsToComplete: 3 },
      { name: 'SQL', level: 60, itemsToComplete: 3 },
      { name: 'Python', level: 50, itemsToComplete: 3 },
      { name: 'Docker', level: 40, itemsToComplete: 2 },
    ];

    for (const sk of userSkillsData) {
      const skill = db.get('SELECT id FROM skills WHERE LOWER(name) = LOWER(?)', [sk.name]);
      if (skill) {
        // Upsert user_skills
        const existingUS = db.get('SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ?', [userId, skill.id]);
        if (existingUS) {
          db.run('UPDATE user_skills SET level = ? WHERE id = ?', [sk.level, existingUS.id]);
        } else {
          db.run('INSERT INTO user_skills (user_id, skill_id, level, notes) VALUES (?, ?, ?, ?)', [
            userId, skill.id, sk.level, 'Initial assessment'
          ]);
        }

        // Checklist completions
        const items = db.query('SELECT id FROM skill_checklist_items WHERE skill_id = ? ORDER BY sort_order ASC', [skill.id]);
        db.run('DELETE FROM user_skill_checklist WHERE user_id = ? AND skill_id = ?', [userId, skill.id]);
        items.slice(0, sk.itemsToComplete).forEach(item => {
          db.run('INSERT INTO user_skill_checklist (user_id, skill_id, checklist_item_id) VALUES (?, ?, ?)', [
            userId, skill.id, item.id
          ]);
        });
      }
    }

    // Roadmap
    const fullStackRole = db.get("SELECT id FROM job_roles WHERE title = 'Full Stack Developer'");
    if (fullStackRole) {
      db.run('DELETE FROM learning_roadmaps WHERE user_id = ?', [userId]);
      const res = db.run(
        'INSERT INTO learning_roadmaps (user_id, job_role_id, title, status, progress_percent) VALUES (?, ?, ?, \'active\', 40)',
        [userId, fullStackRole.id, 'Full Stack Developer Career Path']
      );
      const roadmapId = res.lastInsertRowid;

      // 10 Sample Roadmap Tasks (4 completed, 6 pending -> 40% initial progress)
      const sampleRoadmapTasks = [
        ['HTML & CSS Fundamentals & Modern Flexbox/Grid Layouts', 'Phase 1', 'Beginner', 'done', '2026-11-05T10:00:00.000Z', 1],
        ['Master Modern JavaScript ES6+ & Async/Await', 'Phase 1', 'Intermediate', 'done', '2026-11-07T14:30:00.000Z', 2],
        ['Component State Management & React Custom Hooks', 'Phase 2', 'Intermediate', 'done', '2026-11-09T16:00:00.000Z', 3],
        ['RESTful API Architecture & Authentication', 'Phase 2', 'Intermediate', 'done', '2026-11-10T12:00:00.000Z', 4],
        ['Relational Database Design & SQL Joins with PostgreSQL', 'Phase 3', 'Intermediate', 'pending', null, 5],
        ['Express Middleware, Error Handling & Rate Limiting', 'Phase 3', 'Intermediate', 'pending', null, 6],
        ['Full-Stack Capstone: Secure E-Commerce Platform', 'Phase 4', 'Advanced', 'pending', null, 7],
        ['Docker Containerization & Docker Compose for Multi-Services', 'Phase 4', 'Intermediate', 'pending', null, 8],
        ['Automated CI/CD Workflows with GitHub Actions', 'Phase 5', 'Intermediate', 'pending', null, 9],
        ['Production Deployment, Monitoring & Performance Tuning', 'Phase 5', 'Advanced', 'pending', null, 10],
      ];

      sampleRoadmapTasks.forEach(st => {
        db.run(`
          INSERT INTO roadmap_tasks (
            roadmap_id, skill_name, title, description, phase, difficulty, status, completed_at, sort_order
          ) VALUES (?, 'Full Stack', ?, 'Step-by-step hands-on guided project module', ?, ?, ?, ?, ?)
        `, [roadmapId, st[0], st[1], st[2], st[3], st[4], st[5]]);
      });
    }

    // User To-Do Tasks (2 completed, 4 pending -> total 6 tasks)
    db.run('DELETE FROM tasks WHERE user_id = ?', [userId]);
    const sampleUserTasks = [
      ['Solve 3 LeetCode Two-Pointer problems', 'Practice array manipulation and sliding window algorithms', 'today', 'high', 1, '2026-11-11T14:21:04.000Z'],
      ['Review React 19 useActionState documentation', 'Read official blog and experimental features overview', 'today', 'medium', 1, '2026-11-11T11:21:04.000Z'],
      ['Implement rate limiting on auth endpoints', 'Use express-rate-limit to protect against brute force login attempts', 'today', 'high', 0, null],
      ['Read PostgreSQL Indexing and B-Tree deep dive', 'Understand explain analyze and compound index optimization', 'today', 'medium', 0, null],
      ['Build responsive navigation drawer for mobile UI', 'CSS transitions and touch event handling', 'upcoming', 'medium', 0, null],
      ['Configure Jest unit tests for token verification', 'Automate test coverage for auth and refresh middleware', 'upcoming', 'low', 0, null],
    ];

    sampleUserTasks.forEach(ut => {
      db.run(`
        INSERT INTO tasks (user_id, name, description, due, priority, completed, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [userId, ut[0], ut[1], ut[2], ut[3], ut[4], ut[5]]);
    });

    console.log(`✅ ${target.name} seeded successfully with live interactive data!`);
  }

  console.log('\n====================================================');
  console.log('🎉 SkillMap Database Seeding Complete!');
  console.log('🔑 Demo User Accounts (Password: Password123):');
  console.log('   - Mohit R:     mohit@skillmap.dev');
  console.log('   - Alex Rivera: student@skillmap.dev');
  console.log('   - Sarah Chen:  sarah.data@skillmap.dev');
  console.log('====================================================\n');
}

if (require.main === module) {
  runSeed().catch(err => {
    console.error('💥 Seed failed:', err);
    process.exit(1);
  });
}

module.exports = {
  runSeed,
};
