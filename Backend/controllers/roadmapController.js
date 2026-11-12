const { getDb } = require('../database/connection');

// Roadmap task templates per skill — provides meaningful learning steps
const SKILL_ROADMAP_TEMPLATES = {
  'HTML & CSS': [
    { title: 'Learn Semantic HTML Elements', desc: 'Master header, nav, main, section, article, aside, footer tags', difficulty: 'beginner', hours: 3, url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
    { title: 'CSS Box Model & Layouts', desc: 'Understand margin, padding, border, and display properties', difficulty: 'beginner', hours: 4, url: 'https://css-tricks.com/the-css-box-model/' },
    { title: 'CSS Flexbox Deep Dive', desc: 'Build flexible responsive layouts with Flexbox', difficulty: 'intermediate', hours: 5, url: 'https://flexboxfroggy.com/' },
    { title: 'CSS Grid Layout', desc: 'Master two-dimensional layouts with Grid', difficulty: 'intermediate', hours: 5, url: 'https://cssgridgarden.com/' },
    { title: 'Responsive Design & Media Queries', desc: 'Build mobile-first responsive websites', difficulty: 'intermediate', hours: 4, url: 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design' },
  ],
  'JavaScript': [
    { title: 'Variables, Types & Operators', desc: 'let, const, var, primitives, type coercion', difficulty: 'beginner', hours: 3, url: 'https://javascript.info/types' },
    { title: 'Functions & Scope', desc: 'Declarations, expressions, arrow functions, closures', difficulty: 'beginner', hours: 4, url: 'https://javascript.info/function-basics' },
    { title: 'DOM Manipulation', desc: 'Querying, creating, modifying DOM elements and events', difficulty: 'intermediate', hours: 5, url: 'https://javascript.info/document' },
    { title: 'Async JavaScript', desc: 'Promises, async/await, fetch API, error handling', difficulty: 'intermediate', hours: 6, url: 'https://javascript.info/async' },
    { title: 'ES6+ Modern Features', desc: 'Destructuring, spread, modules, template literals, classes', difficulty: 'intermediate', hours: 5, url: 'https://javascript.info/js-misc' },
  ],
  'React.js': [
    { title: 'React Fundamentals', desc: 'JSX, components, props, and rendering', difficulty: 'beginner', hours: 5, url: 'https://react.dev/learn' },
    { title: 'State & Hooks', desc: 'useState, useEffect, and custom hooks', difficulty: 'intermediate', hours: 6, url: 'https://react.dev/reference/react' },
    { title: 'React Router & Navigation', desc: 'Client-side routing with React Router', difficulty: 'intermediate', hours: 4, url: 'https://reactrouter.com/en/main/start/tutorial' },
    { title: 'State Management', desc: 'Context API, useReducer, or Redux basics', difficulty: 'advanced', hours: 6, url: 'https://react.dev/learn/managing-state' },
    { title: 'Build a React Project', desc: 'Build a complete CRUD application with React', difficulty: 'advanced', hours: 10, url: 'https://react.dev/learn/thinking-in-react' },
  ],
  'Node.js': [
    { title: 'Node.js Fundamentals', desc: 'Event loop, modules, npm, file system', difficulty: 'beginner', hours: 4, url: 'https://nodejs.org/en/docs/' },
    { title: 'Express.js Basics', desc: 'Routes, middleware, request/response handling', difficulty: 'intermediate', hours: 5, url: 'https://expressjs.com/en/starter/hello-world.html' },
    { title: 'REST API Design', desc: 'Build CRUD APIs with proper HTTP methods and status codes', difficulty: 'intermediate', hours: 6, url: 'https://www.theodinproject.com/paths/full-stack-javascript/courses/nodejs' },
    { title: 'Database Integration', desc: 'Connect Node.js to SQL/MongoDB databases', difficulty: 'intermediate', hours: 5, url: 'https://node-postgres.com/' },
    { title: 'Authentication & Security', desc: 'JWT, bcrypt, CORS, helmet middleware', difficulty: 'advanced', hours: 6, url: 'https://nodejs.org/en/docs/guides/' },
  ],
  'Python': [
    { title: 'Python Basics', desc: 'Variables, data types, control flow, functions', difficulty: 'beginner', hours: 4, url: 'https://docs.python.org/3/tutorial/' },
    { title: 'Data Structures in Python', desc: 'Lists, dicts, sets, tuples, comprehensions', difficulty: 'beginner', hours: 4, url: 'https://docs.python.org/3/tutorial/datastructures.html' },
    { title: 'OOP in Python', desc: 'Classes, inheritance, polymorphism, encapsulation', difficulty: 'intermediate', hours: 5, url: 'https://realpython.com/python3-object-oriented-programming/' },
    { title: 'File I/O & Exception Handling', desc: 'Reading/writing files, try/except, context managers', difficulty: 'intermediate', hours: 3, url: 'https://automatetheboringstuff.com/' },
    { title: 'Python Standard Library', desc: 'os, sys, json, re, datetime, collections', difficulty: 'intermediate', hours: 4, url: 'https://docs.python.org/3/library/' },
  ],
  'SQL': [
    { title: 'SQL SELECT & Filtering', desc: 'SELECT, WHERE, ORDER BY, LIMIT, LIKE', difficulty: 'beginner', hours: 3, url: 'https://sqlzoo.net/' },
    { title: 'SQL Joins', desc: 'INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL JOIN', difficulty: 'intermediate', hours: 4, url: 'https://www.w3schools.com/sql/sql_join.asp' },
    { title: 'Aggregation & Grouping', desc: 'GROUP BY, HAVING, COUNT, SUM, AVG, MIN, MAX', difficulty: 'intermediate', hours: 3, url: 'https://mode.com/sql-tutorial/' },
    { title: 'Subqueries & CTEs', desc: 'Nested queries, WITH clause, derived tables', difficulty: 'advanced', hours: 4, url: 'https://www.sqlitetutorial.net/' },
    { title: 'Database Design & Normalization', desc: '1NF, 2NF, 3NF, indexes, constraints', difficulty: 'advanced', hours: 5, url: 'https://www.studytonight.com/dbms/database-normalization.php' },
  ],
  'Git & GitHub': [
    { title: 'Git Basics', desc: 'init, add, commit, status, log, diff', difficulty: 'beginner', hours: 2, url: 'https://git-scm.com/book/en/v2' },
    { title: 'Branching & Merging', desc: 'Create branches, merge, resolve conflicts', difficulty: 'intermediate', hours: 3, url: 'https://learngitbranching.js.org/' },
    { title: 'GitHub Workflow', desc: 'Pull requests, code reviews, issues, forks', difficulty: 'intermediate', hours: 3, url: 'https://guides.github.com/' },
    { title: 'Advanced Git', desc: 'Rebase, cherry-pick, stash, tags, hooks', difficulty: 'advanced', hours: 4, url: 'https://git-scm.com/book/en/v2' },
  ],
  'Docker': [
    { title: 'Docker Fundamentals', desc: 'Images, containers, Dockerfile, docker run', difficulty: 'beginner', hours: 4, url: 'https://docs.docker.com/get-started/' },
    { title: 'Docker Compose', desc: 'Multi-container apps with docker-compose.yml', difficulty: 'intermediate', hours: 4, url: 'https://docs.docker.com/compose/' },
    { title: 'Docker Networking & Volumes', desc: 'Container networking, persistent storage', difficulty: 'intermediate', hours: 3, url: 'https://docker-curriculum.com/' },
  ],
  'AWS': [
    { title: 'Cloud Computing Concepts', desc: 'IaaS, PaaS, SaaS, regions, availability zones', difficulty: 'beginner', hours: 3, url: 'https://aws.amazon.com/getting-started/' },
    { title: 'Core AWS Services', desc: 'EC2, S3, RDS, IAM, VPC essentials', difficulty: 'intermediate', hours: 8, url: 'https://aws.amazon.com/training/digital/' },
    { title: 'Serverless with Lambda', desc: 'AWS Lambda, API Gateway, DynamoDB', difficulty: 'advanced', hours: 6, url: 'https://aws.amazon.com/lambda/' },
  ],
  'Machine Learning': [
    { title: 'ML Fundamentals', desc: 'Supervised vs unsupervised, bias-variance tradeoff', difficulty: 'beginner', hours: 5, url: 'https://www.coursera.org/learn/machine-learning' },
    { title: 'Scikit-learn Basics', desc: 'Classification, regression, cross-validation', difficulty: 'intermediate', hours: 6, url: 'https://scikit-learn.org/stable/tutorial/' },
    { title: 'Feature Engineering', desc: 'Feature selection, encoding, scaling, pipelines', difficulty: 'intermediate', hours: 5, url: 'https://www.kaggle.com/learn/feature-engineering' },
    { title: 'Model Evaluation', desc: 'Metrics, confusion matrix, ROC-AUC, cross-validation', difficulty: 'advanced', hours: 4, url: 'https://www.kaggle.com/learn/intro-to-machine-learning' },
  ],
  'Data Structures & Algorithms': [
    { title: 'Arrays & Strings', desc: 'Two pointers, sliding window, prefix sums', difficulty: 'beginner', hours: 6, url: 'https://neetcode.io/' },
    { title: 'Linked Lists & Stacks', desc: 'Singly/doubly linked lists, stack operations', difficulty: 'intermediate', hours: 5, url: 'https://leetcode.com/' },
    { title: 'Trees & Graphs', desc: 'BFS, DFS, binary trees, graph traversals', difficulty: 'intermediate', hours: 8, url: 'https://neetcode.io/' },
    { title: 'Dynamic Programming', desc: 'Memoization, tabulation, common DP patterns', difficulty: 'advanced', hours: 10, url: 'https://leetcode.com/' },
    { title: 'Sorting & Searching', desc: 'Binary search, quicksort, mergesort, heaps', difficulty: 'intermediate', hours: 5, url: 'https://visualgo.net/' },
  ],
  'Linux': [
    { title: 'Linux Command Line Basics', desc: 'Navigation, file ops, permissions, pipes', difficulty: 'beginner', hours: 4, url: 'https://linuxjourney.com/' },
    { title: 'Shell Scripting', desc: 'Bash scripts, variables, loops, conditionals', difficulty: 'intermediate', hours: 5, url: 'https://www.shellscript.sh/' },
    { title: 'Process & System Management', desc: 'ps, top, systemd, cron, logs', difficulty: 'intermediate', hours: 4, url: 'https://linuxjourney.com/' },
  ],
  'System Design': [
    { title: 'System Design Basics', desc: 'Scalability, load balancing, caching', difficulty: 'intermediate', hours: 5, url: 'https://github.com/donnemartin/system-design-primer' },
    { title: 'Database Design', desc: 'SQL vs NoSQL, sharding, replication, indexing', difficulty: 'intermediate', hours: 5, url: 'https://github.com/donnemartin/system-design-primer' },
    { title: 'Distributed Systems', desc: 'CAP theorem, consistency, availability, partitioning', difficulty: 'advanced', hours: 6, url: 'https://github.com/donnemartin/system-design-primer' },
  ],
  'TypeScript': [
    { title: 'TypeScript Basics', desc: 'Types, interfaces, enums, type assertions', difficulty: 'beginner', hours: 4, url: 'https://www.typescriptlang.org/docs/handbook/' },
    { title: 'Advanced TypeScript', desc: 'Generics, utility types, decorators, mapped types', difficulty: 'intermediate', hours: 5, url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html' },
  ],
  'MongoDB': [
    { title: 'MongoDB CRUD', desc: 'insertOne, find, updateOne, deleteOne, queries', difficulty: 'beginner', hours: 4, url: 'https://university.mongodb.com/' },
    { title: 'Mongoose & Data Modeling', desc: 'Schemas, models, relationships, population', difficulty: 'intermediate', hours: 5, url: 'https://mongoosejs.com/docs/' },
  ],
  'CI/CD': [
    { title: 'CI/CD Concepts', desc: 'Continuous integration, delivery, deployment pipelines', difficulty: 'beginner', hours: 3, url: 'https://docs.github.com/en/actions' },
    { title: 'GitHub Actions', desc: 'Workflows, triggers, jobs, steps, secrets', difficulty: 'intermediate', hours: 5, url: 'https://docs.github.com/en/actions' },
  ],
  'Kubernetes': [
    { title: 'Kubernetes Concepts', desc: 'Pods, Services, Deployments, namespaces', difficulty: 'intermediate', hours: 6, url: 'https://kubernetes.io/docs/tutorials/' },
    { title: 'Deploying to Kubernetes', desc: 'kubectl, YAML manifests, ConfigMaps, Secrets', difficulty: 'advanced', hours: 6, url: 'https://kubernetes.io/docs/tutorials/' },
  ],
};

function getDefaultTasks(skillName, gap) {
  const tasks = [
    { title: `Learn ${skillName} fundamentals`, desc: `Study core concepts and basics of ${skillName}`, difficulty: 'beginner', hours: 5, url: '' },
    { title: `Practice ${skillName} with exercises`, desc: `Complete hands-on exercises and mini-projects`, difficulty: 'intermediate', hours: 8, url: '' },
    { title: `Build a project using ${skillName}`, desc: `Apply your knowledge in a real project`, difficulty: 'advanced', hours: 10, url: '' },
  ];
  if (gap <= 20) return tasks.slice(0, 1);
  if (gap <= 40) return tasks.slice(0, 2);
  return tasks;
}

// GET /api/roadmap — get user's active roadmap
function getRoadmap(req, res, next) {
  try {
    const db = getDb();

    const roadmap = db.prepare(`
      SELECT lr.*, jr.title AS role_title, jr.description AS role_description
      FROM learning_roadmaps lr
      JOIN job_roles jr ON jr.id = lr.job_role_id
      WHERE lr.user_id = ? AND lr.status = 'active'
      ORDER BY lr.created_at DESC
      LIMIT 1
    `).get(req.userId);

    if (!roadmap) {
      return res.json({ roadmap: null, tasks: [], stats: { total: 0, done: 0, completed: 0, inProgress: 0, pending: 0, progressPercent: 0 }, message: 'No active roadmap. Select a job role to generate one.' });
    }

    const tasks = db.prepare(`
      SELECT * FROM roadmap_tasks WHERE roadmap_id = ? ORDER BY sort_order ASC, priority DESC
    `).all(roadmap.id);

    // Formula: Progress Percentage = (Number of Completed Tasks / Total Number of Tasks) * 100
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const pending = total - done;
    const progressPercent = total > 0 ? Math.round((done / total) * 100) : 0;

    // Keep database in sync
    if (roadmap.progress_percent !== progressPercent) {
      db.prepare('UPDATE learning_roadmaps SET progress_percent = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(progressPercent, roadmap.id);
    }

    res.json({
      roadmap: { ...roadmap, progress_percent: progressPercent },
      tasks,
      stats: { total, done, completed: done, inProgress, pending, progressPercent },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/roadmap/generate — generate roadmap for a job role
function generateRoadmap(req, res, next) {
  try {
    const { job_role_id } = req.body;
    const db = getDb();

    const role = db.prepare('SELECT * FROM job_roles WHERE id = ?').get(job_role_id);
    if (!role) {
      return res.status(404).json({ error: 'Job role not found.' });
    }

    // Deactivate previous roadmaps
    db.prepare("UPDATE learning_roadmaps SET status = 'archived' WHERE user_id = ? AND status = 'active'")
      .run(req.userId);

    // Create new roadmap
    const roadmapResult = db.prepare(`
      INSERT INTO learning_roadmaps (user_id, job_role_id, title, status, progress_percent)
      VALUES (?, ?, ?, 'active', 0)
    `).run(req.userId, job_role_id, `${role.title} Roadmap`);

    const roadmapId = roadmapResult.lastInsertRowid;

    // Get required skills + user's current levels
    const requiredSkills = db.prepare(`
      SELECT jrs.*, s.name AS skill_name
      FROM job_role_skills jrs
      JOIN skills s ON s.id = jrs.skill_id
      WHERE jrs.job_role_id = ?
      ORDER BY jrs.weight DESC
    `).all(job_role_id);

    const userSkills = db.prepare(`
      SELECT us.skill_id, us.level
      FROM user_skills us
      WHERE us.user_id = ?
    `).all(req.userId);

    const userSkillMap = {};
    for (const us of userSkills) {
      userSkillMap[us.skill_id] = us.level;
    }

    // Generate tasks for skills with gaps
    const insertTask = db.prepare(`
      INSERT INTO roadmap_tasks (roadmap_id, skill_name, title, description, phase, difficulty, resource_url, resource_title, estimated_hours, priority, sort_order, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `);

    let sortOrder = 0;
    const insertAllTasks = db.transaction(() => {
      for (const rs of requiredSkills) {
        const userLevel = userSkillMap[rs.skill_id] || 0;
        const gap = Math.max(0, rs.required_level - userLevel);

        if (gap <= 0) continue; // Skill already met

        const templates = SKILL_ROADMAP_TEMPLATES[rs.skill_name] || getDefaultTasks(rs.skill_name, gap);

        let tasksToAdd;
        if (gap <= 15) {
          tasksToAdd = templates.slice(-1);
        } else if (gap <= 30) {
          tasksToAdd = templates.slice(-2);
        } else if (gap <= 50) {
          tasksToAdd = templates.slice(0, Math.min(3, templates.length));
        } else {
          tasksToAdd = templates;
        }

        const phase = `Phase ${sortOrder + 1}`;
        const priority = Math.round(rs.weight * 10);

        for (const t of tasksToAdd) {
          sortOrder++;
          insertTask.run(
            roadmapId, rs.skill_name, t.title, t.desc,
            phase, t.difficulty, t.url || '', t.title,
            t.hours, priority, sortOrder
          );
        }
      }
    });
    insertAllTasks();

    const roadmap = db.prepare('SELECT * FROM learning_roadmaps WHERE id = ?').get(roadmapId);
    const tasks = db.prepare('SELECT * FROM roadmap_tasks WHERE roadmap_id = ? ORDER BY sort_order ASC').all(roadmapId);

    res.status(201).json({
      message: 'Roadmap generated successfully!',
      roadmap,
      tasks,
      stats: { total: tasks.length, done: 0, completed: 0, inProgress: 0, pending: tasks.length, progressPercent: 0 },
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/roadmap/tasks/:id — update roadmap task status
function updateRoadmapTask(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const db = getDb();

    // Verify task belongs to user's active roadmap
    const task = db.prepare(`
      SELECT rt.*, lr.user_id FROM roadmap_tasks rt
      JOIN learning_roadmaps lr ON lr.id = rt.roadmap_id
      WHERE rt.id = ? AND lr.user_id = ?
    `).get(id, req.userId);

    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    // Determine target status: if not provided or empty, toggle between 'done' and 'pending'
    let newStatus = status;
    if (!newStatus) {
      newStatus = task.status === 'done' ? 'pending' : 'done';
    }

    const completedAt = newStatus === 'done' ? new Date().toISOString() : null;

    // Update the task status in database
    db.prepare('UPDATE roadmap_tasks SET status = ?, completed_at = ? WHERE id = ?')
      .run(newStatus, completedAt, id);

    // Recalculate roadmap progress accurately from actual database records
    const allRoadmapTasks = db.prepare('SELECT id, status, skill_name FROM roadmap_tasks WHERE roadmap_id = ?').all(task.roadmap_id);
    const total = allRoadmapTasks.length;
    const done = allRoadmapTasks.filter(t => t.status === 'done').length;
    const inProgress = allRoadmapTasks.filter(t => t.status === 'in_progress').length;
    const pending = total - done;

    // Formula: Progress Percentage = (Number of Completed Tasks / Total Number of Tasks) * 100
    const progressPercent = total > 0 ? Math.round((done / total) * 100) : 0;

    // Persist roadmap progress
    db.prepare('UPDATE learning_roadmaps SET progress_percent = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(progressPercent, task.roadmap_id);

    // Calculate individual skill progress percentage for this task's skill
    const skillTasks = allRoadmapTasks.filter(t => t.skill_name === task.skill_name);
    const skillTotal = skillTasks.length;
    const skillDone = skillTasks.filter(t => t.status === 'done').length;
    const skillProgressPercent = skillTotal > 0 ? Math.round((skillDone / skillTotal) * 100) : 0;

    // Sync individual skill level in user_skills table
    const skillRecord = db.prepare('SELECT id FROM skills WHERE name = ?').get(task.skill_name);
    if (skillRecord) {
      const existingUserSkill = db.prepare('SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ?')
        .get(req.userId, skillRecord.id);
      if (existingUserSkill) {
        db.prepare('UPDATE user_skills SET level = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(skillProgressPercent, existingUserSkill.id);
      } else {
        db.prepare('INSERT INTO user_skills (user_id, skill_id, level, notes) VALUES (?, ?, ?, ?)')
          .run(req.userId, skillRecord.id, skillProgressPercent, 'Progress from learning tasks');
      }
    }

    // Calculate overall tasks across all tasks for dashboard and progress
    const userTasks = db.prepare('SELECT completed FROM tasks WHERE user_id = ?').all(req.userId);
    const totalUserTasks = userTasks.length;
    const completedUserTasks = userTasks.filter(t => t.completed).length;

    const grandTotal = total + totalUserTasks;
    const grandCompleted = done + completedUserTasks;
    const grandRemaining = grandTotal - grandCompleted;
    const overallProgress = grandTotal > 0 ? Math.round((grandCompleted / grandTotal) * 100) : progressPercent;

    const updatedTask = db.prepare('SELECT * FROM roadmap_tasks WHERE id = ?').get(id);

    res.json({
      message: newStatus === 'done' ? 'Task marked as completed!' : 'Task marked as pending.',
      task: updatedTask,
      roadmapStats: {
        total,
        done,
        completed: done,
        inProgress,
        pending,
        progressPercent,
      },
      skillStats: {
        skillName: task.skill_name,
        total: skillTotal,
        done: skillDone,
        completed: skillDone,
        progressPercent: skillProgressPercent,
      },
      overallStats: {
        totalTasks: grandTotal,
        completedTasks: grandCompleted,
        remainingTasks: grandRemaining,
        overallProgress,
      },
      progressPercent,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getRoadmap, generateRoadmap, updateRoadmapTask };
