require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const { getDb, closeDb } = require('./connection');
const { populateChecklistItems } = require('./migrate');

function seed() {
  const db = getDb();
  console.log('🌱 Seeding demo database with sample data...');

  // ─────────────────────────────────────────────────────────────
  // 1. MASTER SKILL CATALOG
  // ─────────────────────────────────────────────────────────────
  const skillInsert = db.prepare(`
    INSERT OR IGNORE INTO skills (name, category, icon, color) VALUES (?, ?, ?, ?)
  `);

  const skillsData = [
    // Web Development
    ['HTML & CSS', 'web', '🌐', '#fef3c7'],
    ['JavaScript', 'web', '⚡', '#fef3c7'],
    ['TypeScript', 'web', '📘', '#cffafe'],
    ['React.js', 'web', '⚛️', '#cffafe'],
    ['Angular', 'web', '🅰️', '#fee2e2'],
    ['Vue.js', 'web', '💚', '#d1fae5'],
    ['Node.js', 'web', '🟢', '#d1fae5'],
    ['Express.js', 'web', '🚂', '#d1fae5'],
    ['Next.js', 'web', '▲', '#f1f5f9'],
    ['REST APIs', 'web', '🔌', '#ede9fe'],
    ['GraphQL', 'web', '◈', '#fce7f3'],
    ['Tailwind CSS', 'web', '🎨', '#cffafe'],
    ['Bootstrap', 'web', '🅱️', '#ede9fe'],

    // Data / AI
    ['Python', 'data', '🐍', '#d1fae5'],
    ['R Programming', 'data', '📊', '#cffafe'],
    ['SQL', 'data', '🗄️', '#fef3c7'],
    ['Excel', 'data', '📊', '#d1fae5'],
    ['MongoDB', 'data', '🍃', '#d1fae5'],
    ['PostgreSQL', 'data', '🐘', '#cffafe'],
    ['Machine Learning', 'data', '🤖', '#ede9fe'],
    ['Deep Learning', 'data', '🧠', '#ede9fe'],
    ['Data Analysis', 'data', '📈', '#fef3c7'],
    ['Pandas', 'data', '🐼', '#d1fae5'],
    ['NumPy', 'data', '🔢', '#cffafe'],
    ['TensorFlow', 'data', '🔶', '#fef3c7'],
    ['PyTorch', 'data', '🔥', '#fee2e2'],
    ['NLP', 'data', '💬', '#ede9fe'],
    ['Computer Vision', 'data', '👁️', '#cffafe'],
    ['Statistics', 'data', '📉', '#fef3c7'],
    ['Power BI', 'data', '📊', '#fef3c7'],
    ['Tableau', 'data', '📋', '#cffafe'],
    ['Apache Spark', 'data', '✨', '#fef3c7'],

    // Tools & DevOps
    ['Git & GitHub', 'tools', '🔧', '#fee2e2'],
    ['Docker', 'tools', '🐳', '#cffafe'],
    ['Kubernetes', 'tools', '☸️', '#cffafe'],
    ['AWS', 'tools', '☁️', '#fef3c7'],
    ['Azure', 'tools', '🔷', '#cffafe'],
    ['GCP', 'tools', '🌩️', '#fef3c7'],
    ['Linux', 'tools', '🐧', '#f1f5f9'],
    ['CI/CD', 'tools', '🔄', '#d1fae5'],
    ['Jenkins', 'tools', '🤵', '#f1f5f9'],
    ['Terraform', 'tools', '🏗️', '#ede9fe'],
    ['Ansible', 'tools', '🅰️', '#fee2e2'],
    ['Nginx', 'tools', '🔀', '#d1fae5'],
    ['VS Code', 'tools', '💻', '#cffafe'],
    ['Postman', 'tools', '📮', '#fef3c7'],

    // Programming Languages
    ['Java', 'tools', '☕', '#fee2e2'],
    ['C++', 'tools', '⚙️', '#cffafe'],
    ['C#', 'tools', '🎯', '#ede9fe'],
    ['Go', 'tools', '🐹', '#cffafe'],
    ['Rust', 'tools', '🦀', '#fef3c7'],
    ['PHP', 'tools', '🐘', '#ede9fe'],
    ['Ruby', 'tools', '💎', '#fee2e2'],
    ['Swift', 'tools', '🕊️', '#fef3c7'],
    ['Kotlin', 'tools', '🎯', '#ede9fe'],

    // Mobile
    ['React Native', 'web', '📱', '#cffafe'],
    ['Flutter', 'web', '🦋', '#cffafe'],
    ['Android (Java/Kotlin)', 'web', '🤖', '#d1fae5'],
    ['iOS (Swift)', 'web', '🍎', '#f1f5f9'],

    // Soft Skills
    ['Communication', 'soft', '🗣️', '#fef3c7'],
    ['Problem Solving', 'soft', '🧩', '#d1fae5'],
    ['Teamwork', 'soft', '🤝', '#cffafe'],
    ['Leadership', 'soft', '👑', '#fef3c7'],
    ['Time Management', 'soft', '⏰', '#ede9fe'],
    ['Critical Thinking', 'soft', '🎯', '#d1fae5'],

    // Other / Fundamentals
    ['Data Structures & Algorithms', 'other', '🌳', '#d1fae5'],
    ['System Design', 'other', '🏛️', '#ede9fe'],
    ['Operating Systems', 'other', '🖥️', '#f1f5f9'],
    ['Computer Networks', 'other', '🌐', '#cffafe'],
    ['DBMS', 'other', '🗃️', '#fef3c7'],
    ['OOP Concepts', 'other', '📦', '#d1fae5'],
    ['Design Patterns', 'other', '🧱', '#ede9fe'],
    ['Agile / Scrum', 'other', '🏃', '#d1fae5'],
    ['Testing (Unit/Integration)', 'other', '🧪', '#fee2e2'],
    ['Cybersecurity Basics', 'other', '🔒', '#fee2e2'],
  ];

  const insertSkills = db.transaction(() => {
    for (const s of skillsData) {
      skillInsert.run(s[0], s[1], s[2], s[3]);
    }
  });
  insertSkills();
  console.log(`  ✅ Inserted ${skillsData.length} master skills`);
  populateChecklistItems(db);

  // ─────────────────────────────────────────────────────────────
  // 2. JOB ROLES
  // ─────────────────────────────────────────────────────────────
  const roleInsert = db.prepare(`
    INSERT OR IGNORE INTO job_roles (title, description, category) VALUES (?, ?, ?)
  `);

  const rolesData = [
    ['Frontend Developer', 'Build interactive user interfaces and web applications using modern JavaScript frameworks.', 'web'],
    ['Backend Developer', 'Design and build server-side logic, APIs, and database integrations.', 'web'],
    ['Full Stack Developer', 'Develop both client-side and server-side software for complete web applications.', 'web'],
    ['Java Developer', 'Build enterprise-grade applications using Java, Spring Boot, and related technologies.', 'engineering'],
    ['Python Developer', 'Develop applications, scripts, and data pipelines using Python and its ecosystem.', 'engineering'],
    ['Data Analyst', 'Analyze data sets to identify trends, create visualizations, and support business decisions.', 'data'],
    ['Data Scientist', 'Apply statistical methods and machine learning to extract insights from complex data.', 'data'],
    ['Machine Learning Engineer', 'Design, build, and deploy machine learning models at scale.', 'data'],
    ['DevOps Engineer', 'Automate infrastructure, CI/CD pipelines, and manage cloud deployments.', 'devops'],
    ['Cloud Engineer', 'Design and manage cloud infrastructure on AWS, Azure, or GCP.', 'devops'],
    ['Mobile App Developer', 'Build native or cross-platform mobile applications for iOS and Android.', 'mobile'],
    ['Software Engineer', 'Design, develop, and maintain software systems across the full stack.', 'engineering'],
    ['Cybersecurity Analyst', 'Monitor systems for vulnerabilities, respond to incidents, and implement security protocols.', 'security'],
    ['AI Engineer', 'Build and deploy AI-powered applications using deep learning and NLP.', 'data'],
    ['QA / Test Engineer', 'Design test strategies, write automated tests, and ensure software quality.', 'engineering'],
  ];

  const insertRoles = db.transaction(() => {
    for (const r of rolesData) {
      roleInsert.run(r[0], r[1], r[2]);
    }
  });
  insertRoles();
  console.log(`  ✅ Inserted ${rolesData.length} job roles`);

  // ─────────────────────────────────────────────────────────────
  // 3. JOB ROLE SKILL REQUIREMENTS
  // ─────────────────────────────────────────────────────────────
  const getSkillId = db.prepare('SELECT id FROM skills WHERE name = ?');
  const getRoleId = db.prepare('SELECT id FROM job_roles WHERE title = ?');
  const jrsInsert = db.prepare(`
    INSERT OR IGNORE INTO job_role_skills (job_role_id, skill_id, required_level, weight)
    VALUES (?, ?, ?, ?)
  `);

  const roleSkillMap = {
    'Frontend Developer': [
      ['HTML & CSS', 85, 1.2], ['JavaScript', 80, 1.5], ['TypeScript', 60, 0.8],
      ['React.js', 75, 1.3], ['Tailwind CSS', 60, 0.7], ['Git & GitHub', 70, 0.8],
      ['REST APIs', 65, 0.9], ['Node.js', 40, 0.4], ['Testing (Unit/Integration)', 50, 0.6],
      ['Problem Solving', 60, 0.5], ['Communication', 50, 0.3],
    ],
    'Backend Developer': [
      ['Node.js', 80, 1.3], ['Express.js', 75, 1.2], ['Python', 70, 1.0],
      ['SQL', 75, 1.2], ['PostgreSQL', 65, 0.9], ['MongoDB', 60, 0.8],
      ['REST APIs', 80, 1.3], ['Git & GitHub', 70, 0.8], ['Docker', 55, 0.7],
      ['Linux', 55, 0.6], ['System Design', 50, 0.7], ['Testing (Unit/Integration)', 60, 0.8],
    ],
    'Full Stack Developer': [
      ['HTML & CSS', 75, 1.0], ['JavaScript', 80, 1.3], ['React.js', 70, 1.1],
      ['Node.js', 75, 1.2], ['Express.js', 65, 1.0], ['SQL', 70, 1.0],
      ['MongoDB', 60, 0.8], ['REST APIs', 75, 1.1], ['Git & GitHub', 70, 0.8],
      ['Docker', 50, 0.6], ['TypeScript', 55, 0.7], ['Testing (Unit/Integration)', 55, 0.7],
      ['System Design', 50, 0.6], ['Linux', 45, 0.5],
    ],
    'Java Developer': [
      ['Java', 85, 1.5], ['SQL', 70, 1.0], ['Git & GitHub', 70, 0.8],
      ['REST APIs', 70, 1.0], ['System Design', 60, 0.8], ['Design Patterns', 65, 0.9],
      ['Docker', 50, 0.6], ['Testing (Unit/Integration)', 65, 0.9],
      ['Data Structures & Algorithms', 70, 1.0], ['OOP Concepts', 80, 1.2],
      ['Linux', 50, 0.5], ['CI/CD', 45, 0.5],
    ],
    'Python Developer': [
      ['Python', 85, 1.5], ['SQL', 65, 0.9], ['Git & GitHub', 70, 0.8],
      ['REST APIs', 70, 1.0], ['Docker', 50, 0.6], ['Linux', 55, 0.6],
      ['Data Structures & Algorithms', 65, 0.9], ['Testing (Unit/Integration)', 60, 0.8],
      ['PostgreSQL', 55, 0.7], ['OOP Concepts', 70, 1.0],
    ],
    'Data Analyst': [
      ['SQL', 80, 1.4], ['Python', 70, 1.1], ['Data Analysis', 80, 1.4],
      ['Statistics', 75, 1.2], ['Pandas', 75, 1.2], ['Power BI', 65, 0.9],
      ['Tableau', 60, 0.8], ['NumPy', 55, 0.7], ['Communication', 65, 0.7],
      ['Problem Solving', 65, 0.7], ['Excel', 50, 0.5],
    ],
    'Data Scientist': [
      ['Python', 80, 1.3], ['Machine Learning', 80, 1.5], ['Statistics', 80, 1.3],
      ['SQL', 70, 1.0], ['Pandas', 75, 1.1], ['NumPy', 70, 1.0],
      ['Deep Learning', 60, 0.8], ['Data Analysis', 70, 1.0],
      ['TensorFlow', 55, 0.7], ['NLP', 50, 0.6],
      ['Communication', 55, 0.5], ['Problem Solving', 70, 0.8],
    ],
    'Machine Learning Engineer': [
      ['Python', 85, 1.3], ['Machine Learning', 85, 1.5], ['Deep Learning', 75, 1.2],
      ['TensorFlow', 70, 1.0], ['PyTorch', 65, 0.9], ['Data Analysis', 65, 0.8],
      ['Statistics', 70, 1.0], ['Docker', 55, 0.7], ['Git & GitHub', 65, 0.7],
      ['Linux', 60, 0.6], ['SQL', 60, 0.7], ['System Design', 55, 0.6],
    ],
    'DevOps Engineer': [
      ['Linux', 80, 1.3], ['Docker', 80, 1.4], ['Kubernetes', 70, 1.2],
      ['CI/CD', 80, 1.3], ['AWS', 70, 1.1], ['Git & GitHub', 75, 0.9],
      ['Terraform', 65, 0.9], ['Python', 55, 0.7], ['Ansible', 55, 0.7],
      ['Nginx', 55, 0.6], ['Jenkins', 60, 0.8], ['Computer Networks', 55, 0.6],
    ],
    'Cloud Engineer': [
      ['AWS', 80, 1.4], ['Azure', 65, 1.0], ['Linux', 75, 1.1],
      ['Docker', 70, 1.1], ['Kubernetes', 65, 1.0], ['Terraform', 65, 0.9],
      ['CI/CD', 65, 0.9], ['Python', 55, 0.7], ['Computer Networks', 60, 0.7],
      ['Git & GitHub', 65, 0.7], ['Nginx', 50, 0.5],
    ],
    'Mobile App Developer': [
      ['React Native', 75, 1.3], ['JavaScript', 75, 1.1], ['Flutter', 60, 0.8],
      ['REST APIs', 70, 1.0], ['Git & GitHub', 65, 0.7], ['SQL', 55, 0.6],
      ['TypeScript', 55, 0.7], ['HTML & CSS', 55, 0.5],
      ['Testing (Unit/Integration)', 55, 0.7], ['Problem Solving', 60, 0.6],
    ],
    'Software Engineer': [
      ['Data Structures & Algorithms', 80, 1.4], ['OOP Concepts', 75, 1.2],
      ['System Design', 65, 1.0], ['Git & GitHub', 70, 0.8],
      ['Python', 65, 0.9], ['Java', 65, 0.9], ['SQL', 65, 0.9],
      ['REST APIs', 65, 0.9], ['Testing (Unit/Integration)', 60, 0.8],
      ['Linux', 55, 0.6], ['Docker', 45, 0.5], ['Design Patterns', 55, 0.7],
      ['Problem Solving', 70, 0.8], ['Communication', 55, 0.5],
    ],
    'Cybersecurity Analyst': [
      ['Cybersecurity Basics', 85, 1.5], ['Computer Networks', 80, 1.3],
      ['Linux', 75, 1.1], ['Python', 60, 0.8], ['Operating Systems', 70, 1.0],
      ['SQL', 55, 0.6], ['Git & GitHub', 50, 0.5],
    ],
    'AI Engineer': [
      ['Python', 85, 1.3], ['Deep Learning', 80, 1.4], ['Machine Learning', 80, 1.4],
      ['TensorFlow', 70, 1.0], ['PyTorch', 70, 1.0], ['NLP', 65, 0.9],
      ['Computer Vision', 60, 0.8], ['Docker', 55, 0.6], ['Git & GitHub', 65, 0.7],
      ['Linux', 55, 0.5], ['REST APIs', 55, 0.6], ['System Design', 55, 0.6],
    ],
    'QA / Test Engineer': [
      ['Testing (Unit/Integration)', 85, 1.5], ['Python', 65, 0.9],
      ['JavaScript', 60, 0.8], ['SQL', 60, 0.7], ['Git & GitHub', 65, 0.7],
      ['REST APIs', 60, 0.7], ['Linux', 45, 0.5],
      ['CI/CD', 55, 0.7], ['Docker', 45, 0.5],
      ['Problem Solving', 65, 0.7], ['Communication', 55, 0.5],
    ],
  };

  const insertRoleSkills = db.transaction(() => {
    for (const [roleTitle, skillsList] of Object.entries(roleSkillMap)) {
      const role = getRoleId.get(roleTitle);
      if (!role) continue;

      for (const [skillName, level, weight] of skillsList) {
        const skill = getSkillId.get(skillName);
        if (!skill) continue;
        jrsInsert.run(role.id, skill.id, level, weight);
      }
    }
  });
  insertRoleSkills();
  console.log('  ✅ Inserted job role skill requirements');

  // ─────────────────────────────────────────────────────────────
  // 4. LEARNING RESOURCES
  // ─────────────────────────────────────────────────────────────
  const resInsert = db.prepare(`
    INSERT OR IGNORE INTO learning_resources (skill_id, title, source, url, type, badge)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const resourcesData = [
    ['HTML & CSS', 'MDN Web Docs', 'Mozilla', 'https://developer.mozilla.org/en-US/docs/Web', 'docs', 'Free'],
    ['HTML & CSS', 'CSS Tricks', 'CSS-Tricks', 'https://css-tricks.com/', 'blog', 'Free'],
    ['HTML & CSS', 'Flexbox Froggy', 'Interactive Game', 'https://flexboxfroggy.com/', 'game', 'Fun!'],
    ['HTML & CSS', 'CSS Grid Garden', 'Interactive Game', 'https://cssgridgarden.com/', 'game', 'Fun!'],
    ['JavaScript', 'javascript.info', 'Open Source', 'https://javascript.info/', 'tutorial', 'Free'],
    ['JavaScript', 'Eloquent JavaScript', 'Book', 'https://eloquentjavascript.net/', 'book', 'Free'],
    ['JavaScript', 'You Don\'t Know JS', 'Open Source Book', 'https://github.com/getify/You-Dont-Know-JS', 'book', 'Free'],
    ['JavaScript', 'freeCodeCamp JS', 'freeCodeCamp.org', 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', 'course', 'Free'],
    ['React.js', 'React Official Docs', 'React.dev', 'https://react.dev/learn', 'docs', 'Official'],
    ['React.js', 'Scrimba React Course', 'Scrimba', 'https://scrimba.com/learn/learnreact', 'course', 'Free'],
    ['React.js', 'Full-Stack Open 2024', 'University of Helsinki', 'https://fullstackopen.com/en/', 'course', 'Free'],
    ['Node.js', 'Node.js Official Docs', 'Node.js', 'https://nodejs.org/en/docs/', 'docs', 'Official'],
    ['Node.js', 'The Odin Project - Node', 'The Odin Project', 'https://www.theodinproject.com/paths/full-stack-javascript/courses/nodejs', 'course', 'Free'],
    ['Python', 'Python Official Tutorial', 'Python.org', 'https://docs.python.org/3/tutorial/', 'docs', 'Official'],
    ['Python', 'Automate the Boring Stuff', 'Book', 'https://automatetheboringstuff.com/', 'book', 'Free'],
    ['Python', 'Kaggle Python Course', 'Kaggle', 'https://www.kaggle.com/learn/python', 'course', 'Free'],
    ['SQL', 'SQLZoo', 'Interactive', 'https://sqlzoo.net/', 'tutorial', 'Free'],
    ['SQL', 'W3Schools SQL', 'W3Schools', 'https://www.w3schools.com/sql/', 'tutorial', 'Free'],
    ['SQL', 'Mode Analytics SQL', 'Mode', 'https://mode.com/sql-tutorial/', 'tutorial', 'Free'],
    ['Git & GitHub', 'Pro Git Book', 'Git SCM', 'https://git-scm.com/book/en/v2', 'book', 'Free'],
    ['Git & GitHub', 'GitHub Guides', 'GitHub', 'https://guides.github.com/', 'docs', 'Free'],
    ['Docker', 'Docker Official Docs', 'Docker', 'https://docs.docker.com/get-started/', 'docs', 'Official'],
    ['Docker', 'Docker for Beginners', 'Docker', 'https://docker-curriculum.com/', 'tutorial', 'Free'],
    ['AWS', 'AWS Free Tier Training', 'Amazon', 'https://aws.amazon.com/training/digital/', 'course', 'Free'],
    ['Machine Learning', 'Andrew Ng ML Course', 'Coursera', 'https://www.coursera.org/learn/machine-learning', 'course', 'Popular'],
    ['Machine Learning', 'Kaggle ML Course', 'Kaggle', 'https://www.kaggle.com/learn/intro-to-machine-learning', 'course', 'Free'],
    ['Data Structures & Algorithms', 'NeetCode.io', 'NeetCode', 'https://neetcode.io/', 'tutorial', 'Popular'],
    ['Data Structures & Algorithms', 'LeetCode', 'LeetCode', 'https://leetcode.com/', 'practice', 'Essential'],
    ['TypeScript', 'TypeScript Handbook', 'Microsoft', 'https://www.typescriptlang.org/docs/handbook/', 'docs', 'Official'],
    ['Linux', 'Linux Journey', 'Community', 'https://linuxjourney.com/', 'tutorial', 'Free'],
    ['System Design', 'System Design Primer', 'GitHub', 'https://github.com/donnemartin/system-design-primer', 'book', 'Popular'],
    ['Data Analysis', 'Kaggle Pandas Course', 'Kaggle', 'https://www.kaggle.com/learn/pandas', 'course', 'Free'],
    ['Pandas', 'Kaggle Pandas Course', 'Kaggle', 'https://www.kaggle.com/learn/pandas', 'course', 'Free'],
    ['Kubernetes', 'Kubernetes Docs', 'Kubernetes.io', 'https://kubernetes.io/docs/tutorials/', 'docs', 'Official'],
    ['CI/CD', 'GitHub Actions Docs', 'GitHub', 'https://docs.github.com/en/actions', 'docs', 'Free'],
  ];

  const insertResources = db.transaction(() => {
    for (const [skillName, title, source, url, type, badge] of resourcesData) {
      const skill = getSkillId.get(skillName);
      const sid = skill ? skill.id : null;
      resInsert.run(sid, title, source, url, type, badge);
    }
  });
  insertResources();
  console.log(`  ✅ Inserted ${resourcesData.length} learning resources`);

  // ─────────────────────────────────────────────────────────────
  // 5. SAMPLE DEMO USERS
  // ─────────────────────────────────────────────────────────────
  const passwordHash = bcrypt.hashSync('Password123', 10);

  const userInsert = db.prepare(`
    INSERT INTO users (email, password_hash, name, college, year, branch, bio)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const demoUsers = [
    {
      email: 'student@skillmap.dev',
      name: 'Alex Rivera',
      college: 'MIT Institute of Technology',
      year: 'Final Year (4th)',
      branch: 'Computer Science & Engineering',
      bio: 'Aspiring Full-Stack Software Engineer passionate about React, Node.js, and cloud systems.',
    },
    {
      email: 'sarah.data@skillmap.dev',
      name: 'Sarah Chen',
      college: 'Stanford University',
      year: '3rd Year',
      branch: 'Data Science & AI',
      bio: 'Data Analyst & ML enthusiast exploring NLP and automated predictive modeling.',
    },
    {
      email: 'david.devops@skillmap.dev',
      name: 'David Kim',
      college: 'UC Berkeley',
      year: 'Final Year (4th)',
      branch: 'Information Technology',
      bio: 'Cloud and infrastructure engineer learning Kubernetes, Terraform, and CI/CD.',
    },
  ];

  for (const u of demoUsers) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(u.email);
    if (!existing) {
      userInsert.run(u.email, passwordHash, u.name, u.college, u.year, u.branch, u.bio);
    }
  }
  console.log(`  ✅ Inserted ${demoUsers.length} sample demo users (Password: Password123)`);

  const alex = db.prepare("SELECT id FROM users WHERE email = 'student@skillmap.dev'").get();
  const sarah = db.prepare("SELECT id FROM users WHERE email = 'sarah.data@skillmap.dev'").get();

  if (alex) {
    const alexId = alex.id;

    // ─────────────────────────────────────────────────────────────
    // 6. SAMPLE USER SKILLS (Alex Rivera)
    // ─────────────────────────────────────────────────────────────
    const alexSkills = [
      ['HTML & CSS', 85, 'Solid mastery of responsive design, Flexbox and Grid'],
      ['JavaScript', 80, 'Strong modern ES6+, async/await, and event-driven patterns'],
      ['React.js', 75, 'Hooks, functional components, context, and state management'],
      ['Node.js', 70, 'REST server architecture, Express middleware, stream handling'],
      ['Express.js', 65, 'Routing, request validation, error handling middleware'],
      ['SQL', 60, 'Relational queries, index optimization, and inner/outer joins'],
      ['Git & GitHub', 75, 'Branching, PR reviews, rebasing, and merge resolution'],
      ['Python', 55, 'Scripting, basic automation, and API data processing'],
      ['REST APIs', 75, 'API specification, status codes, JWT auth headers'],
      ['Docker', 45, 'Containerization basics, Dockerfile authoring, simple compose'],
    ];

    const userSkillInsert = db.prepare(`
      INSERT OR REPLACE INTO user_skills (user_id, skill_id, level, notes)
      VALUES (?, ?, ?, ?)
    `);

    const userChecklistInsert = db.prepare(`
      INSERT OR REPLACE INTO user_skill_checklist (user_id, skill_id, checklist_item_id, completed, updated_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    function seedUserChecklistForSkill(userId, skillId, level) {
      const items = db.prepare('SELECT id, sort_order FROM skill_checklist_items WHERE skill_id = ? ORDER BY sort_order ASC').all(skillId);
      if (items.length === 0) return;
      const numToComplete = Math.min(items.length, Math.max(0, Math.round((level / 100) * items.length)));
      for (let i = 0; i < items.length; i++) {
        const isCompleted = i < numToComplete ? 1 : 0;
        userChecklistInsert.run(userId, skillId, items[i].id, isCompleted);
      }
    }

    for (const [sName, sLevel, sNotes] of alexSkills) {
      const sk = getSkillId.get(sName);
      if (sk) {
        userSkillInsert.run(alexId, sk.id, sLevel, sNotes);
        seedUserChecklistForSkill(alexId, sk.id, sLevel);
      }
    }
    console.log(`  ✅ Inserted ${alexSkills.length} assessed skills with milestone checklists for Alex Rivera`);

    // ─────────────────────────────────────────────────────────────
    // 7. SAMPLE LEARNING ROADMAP & TASKS (Alex Rivera)
    // ─────────────────────────────────────────────────────────────
    const fullStackRole = db.prepare("SELECT id FROM job_roles WHERE title = 'Full Stack Developer'").get();
    if (fullStackRole) {
      // Clear existing roadmap to ensure pristine sample state
      db.prepare('DELETE FROM learning_roadmaps WHERE user_id = ?').run(alexId);

      const rmInsert = db.prepare(`
        INSERT INTO learning_roadmaps (user_id, job_role_id, title, status, progress_percent)
        VALUES (?, ?, ?, 'active', 40)
      `);
      const rmResult = rmInsert.run(alexId, fullStackRole.id, 'Full Stack Developer Career Path');
      const rmId = rmResult.lastInsertRowid;

      const sampleRoadmapTasks = [
        {
          skill: 'HTML & CSS',
          title: 'Responsive Layouts with Flexbox & CSS Grid',
          desc: 'Build fluid mobile-first user interfaces using CSS Grid, Flexbox, and modern CSS custom variables.',
          phase: 'Phase 1 - Frontend Foundations',
          difficulty: 'Beginner',
          hours: 4,
          url: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
          urlTitle: 'MDN CSS Guide',
          status: 'done',
          completedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
        },
        {
          skill: 'JavaScript',
          title: 'Master Modern JavaScript ES6+ & Async/Await',
          desc: 'Deep dive into closures, prototypal inheritance, promises, async/await, and event loops.',
          phase: 'Phase 1 - Frontend Foundations',
          difficulty: 'Intermediate',
          hours: 6,
          url: 'https://javascript.info/',
          urlTitle: 'JavaScript.info Complete Guide',
          status: 'done',
          completedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
        },
        {
          skill: 'React.js',
          title: 'Component State Management & React Custom Hooks',
          desc: 'Architect reusable components using useEffect, useMemo, useCallback, and customized React hooks.',
          phase: 'Phase 2 - Modern Frontend',
          difficulty: 'Intermediate',
          hours: 8,
          url: 'https://react.dev/learn',
          urlTitle: 'Official React Documentation',
          status: 'done',
          completedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
        {
          skill: 'REST APIs',
          title: 'RESTful API Architecture & Authentication',
          desc: 'Design standard REST endpoints following HTTP status code best practices, Bearer auth, and CORS headers.',
          phase: 'Phase 3 - Server & APIs',
          difficulty: 'Intermediate',
          hours: 5,
          url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST',
          urlTitle: 'REST Architecture Best Practices',
          status: 'done',
          completedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
        {
          skill: 'Node.js',
          title: 'Build Resilient Backend Services with Express.js',
          desc: 'Construct a modular Express application with layered controllers, services, routers, and global error handling.',
          phase: 'Phase 3 - Server & APIs',
          difficulty: 'Intermediate',
          hours: 7,
          url: 'https://nodejs.org/en/docs/',
          urlTitle: 'Node.js Documentation',
          status: 'in_progress',
          completedAt: null,
        },
        {
          skill: 'SQL',
          title: 'Database Schema Design & Complex Joins in SQLite/PostgreSQL',
          desc: 'Write high-performance relational queries, indexing strategies, foreign key constraints, and aggregations.',
          phase: 'Phase 4 - Database Mastery',
          difficulty: 'Intermediate',
          hours: 6,
          url: 'https://sqlzoo.net/',
          urlTitle: 'SQLZoo Interactive Queries',
          status: 'pending',
          completedAt: null,
        },
        {
          skill: 'Testing (Unit/Integration)',
          title: 'Automated Unit & Integration Testing with Jest and Supertest',
          desc: 'Write comprehensive test suites covering API endpoints, edge cases, status codes, and mock data.',
          phase: 'Phase 5 - Software Quality',
          difficulty: 'Intermediate',
          hours: 5,
          url: 'https://jestjs.io/',
          urlTitle: 'Jest Testing Framework',
          status: 'pending',
          completedAt: null,
        },
        {
          skill: 'Docker',
          title: 'Containerize Full-Stack Applications with Docker & Docker Compose',
          desc: 'Create multi-stage Dockerfiles for Node backend and static frontend; orchestrate containers with Compose.',
          phase: 'Phase 6 - Deployment & DevOps',
          difficulty: 'Advanced',
          hours: 6,
          url: 'https://docs.docker.com/',
          urlTitle: 'Docker Documentation',
          status: 'pending',
          completedAt: null,
        },
        {
          skill: 'Git & GitHub',
          title: 'CI/CD Pipelines with GitHub Actions Automation',
          desc: 'Configure automated continuous integration workflows to run linting and tests on every pull request.',
          phase: 'Phase 6 - Deployment & DevOps',
          difficulty: 'Intermediate',
          hours: 4,
          url: 'https://docs.github.com/en/actions',
          urlTitle: 'GitHub Actions Guide',
          status: 'pending',
          completedAt: null,
        },
        {
          skill: 'System Design',
          title: 'High-Level System Design, Caching & Scalability Patterns',
          desc: 'Understand caching strategies (Redis), horizontal scaling, load balancing, and microservice trade-offs.',
          phase: 'Phase 7 - Architecture',
          difficulty: 'Advanced',
          hours: 8,
          url: 'https://github.com/donnemartin/system-design-primer',
          urlTitle: 'System Design Primer',
          status: 'pending',
          completedAt: null,
        },
      ];

      const rmTaskInsert = db.prepare(`
        INSERT INTO roadmap_tasks (
          roadmap_id, skill_name, title, description, phase, difficulty,
          estimated_hours, resource_url, resource_title, sort_order, status, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      sampleRoadmapTasks.forEach((t, idx) => {
        rmTaskInsert.run(
          rmId,
          t.skill,
          t.title,
          t.desc,
          t.phase,
          t.difficulty,
          t.hours,
          t.url,
          t.urlTitle,
          idx + 1,
          t.status,
          t.completedAt
        );
      });
      console.log(`  ✅ Inserted active roadmap with ${sampleRoadmapTasks.length} tasks (4 completed, 1 in progress, 5 pending = 40%)`);
    }

    // ─────────────────────────────────────────────────────────────
    // 8. SAMPLE TO-DO TASKS (Alex Rivera)
    // ─────────────────────────────────────────────────────────────
    db.prepare('DELETE FROM tasks WHERE user_id = ?').run(alexId);

    const taskInsert = db.prepare(`
      INSERT INTO tasks (user_id, name, description, due, priority, completed, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const sampleTasks = [
      ['Solve 3 LeetCode Two-Pointer problems', 'Practice array manipulation and sliding window algorithms', 'today', 'today', 1, new Date(Date.now() - 2 * 3600000).toISOString()],
      ['Review React 19 useActionState documentation', 'Read official blog and experimental features overview', 'today', 'today', 1, new Date(Date.now() - 5 * 3600000).toISOString()],
      ['Implement rate limiting on auth endpoints', 'Use express-rate-limit to protect against brute force login attempts', 'today', 'today', 0, null],
      ['Refactor SQL connection pool configurations', 'Ensure WAL journal mode and foreign key constraints are enforced', 'upcoming', 'upcoming', 0, null],
      ['Write integration tests for Roadmap toggle API', 'Verify progress formula and user authorization checks with Jest', 'upcoming', 'upcoming', 0, null],
      ['Prepare mock interview responses on System Design', 'Review CDN caching, database replication, and CAP theorem', 'upcoming', 'upcoming', 0, null],
    ];

    for (const st of sampleTasks) {
      taskInsert.run(alexId, st[0], st[1], st[2], st[3], st[4], st[5]);
    }
    console.log(`  ✅ Inserted ${sampleTasks.length} to-do tasks for Alex Rivera`);

    // ─────────────────────────────────────────────────────────────
    // 9. SAMPLE JOB DESCRIPTION ANALYSIS (Alex Rivera)
    // ─────────────────────────────────────────────────────────────
    db.prepare('DELETE FROM jd_analyses WHERE user_id = ?').run(alexId);

    const jdText = `We are looking for a Full Stack Software Engineer proficient in React.js, JavaScript, Node.js, Express.js, and SQL databases.
Experience with REST APIs, Git & GitHub, Docker, and AWS is required.
Strong problem-solving abilities and communication skills are essential for collaborating in our agile cross-functional team.`;

    const extracted = ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'SQL', 'REST APIs', 'Git & GitHub', 'Docker', 'AWS', 'Problem Solving', 'Communication'];
    const matched = ['React.js', 'JavaScript', 'Node.js', 'Express.js', 'SQL', 'REST APIs', 'Git & GitHub', 'Problem Solving'];
    const missing = ['Docker', 'AWS'];
    const recommendations = [
      'Focus on Docker containerization basics and compose multi-container environments.',
      'Complete cloud fundamentals on AWS (EC2, S3, IAM) to bridge your target role gap.',
      'Highlight your React.js and Node.js production projects in your portfolio.'
    ];

    db.prepare(`
      INSERT INTO jd_analyses (
        user_id, job_description, extracted_skills, matched_skills, missing_skills, match_percentage, recommendations
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      alexId,
      jdText,
      JSON.stringify(extracted),
      JSON.stringify(matched),
      JSON.stringify(missing),
      73,
      JSON.stringify(recommendations)
    );
    console.log('  ✅ Inserted sample Job Description Analysis');

    // ─────────────────────────────────────────────────────────────
    // 10. SAMPLE RESUME RECORD (Alex Rivera)
    // ─────────────────────────────────────────────────────────────
    db.prepare('DELETE FROM resume_files WHERE user_id = ?').run(alexId);

    const resumeSkills = ['JavaScript', 'HTML & CSS', 'React.js', 'Node.js', 'Express.js', 'SQL', 'Git & GitHub', 'REST APIs', 'Python'];
    db.prepare(`
      INSERT INTO resume_files (
        user_id, filename, original_name, file_path, file_size, mime_type,
        extracted_text, extracted_skills, analysis_result
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      alexId,
      'alex_rivera_resume.pdf',
      'Alex_Rivera_Software_Engineer_Resume.pdf',
      'uploads/alex_rivera_resume.pdf',
      128450,
      'application/pdf',
      'ALEX RIVERA\nFull Stack Developer\nSkills: React, JavaScript, Node.js, Express, SQL, Git, REST APIs, Python\nEducation: B.Tech Computer Science, MIT',
      JSON.stringify(resumeSkills),
      JSON.stringify({ matchPercentage: 80, role: 'Full Stack Developer', matchedCount: 8, missingCount: 2 })
    );
    console.log('  ✅ Inserted sample Resume record');
  }

  // ─────────────────────────────────────────────────────────────
  // 11. SAMPLE DATA FOR SECOND USER (Sarah Chen - Data Track)
  // ─────────────────────────────────────────────────────────────
  if (sarah) {
    const sarahId = sarah.id;
    const sarahSkills = [
      ['Python', 85, 'Data analysis, NumPy, Pandas, Scikit-learn'],
      ['SQL', 80, 'Complex aggregate queries, window functions'],
      ['Data Analysis', 80, 'Exploratory data analysis, cleaning, visualization'],
      ['Pandas', 75, 'DataFrame manipulation, time series analysis'],
      ['Statistics', 75, 'Hypothesis testing, distributions, regression'],
      ['Machine Learning', 65, 'Supervised classification and regression models'],
      ['Power BI', 70, 'Executive dashboards and DAX measures'],
      ['Excel', 65, 'Advanced formulas, pivot tables, VLOOKUP'],
    ];

    const userSkillInsert = db.prepare(`
      INSERT OR REPLACE INTO user_skills (user_id, skill_id, level, notes)
      VALUES (?, ?, ?, ?)
    `);

    for (const [sName, sLevel, sNotes] of sarahSkills) {
      const sk = getSkillId.get(sName);
      if (sk) {
        userSkillInsert.run(sarahId, sk.id, sLevel, sNotes);
        seedUserChecklistForSkill(sarahId, sk.id, sLevel);
      }
    }
    console.log(`  ✅ Inserted ${sarahSkills.length} assessed skills with milestone checklists for Sarah Chen`);
  }

  console.log('\n🎉 Demo database successfully seeded with complete sample data!\n');
  closeDb();
}

seed();
