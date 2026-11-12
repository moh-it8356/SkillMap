require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { getDb, closeDb } = require('./connection');

function migrate() {
  const db = getDb();
  console.log('🔄 Running database migrations...');

  db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      college TEXT DEFAULT '',
      year TEXT DEFAULT '',
      branch TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Master skill catalog
    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL DEFAULT 'other',
      icon TEXT DEFAULT '⭐',
      color TEXT DEFAULT '#f1f5f9'
    );

    -- User's assessed skills
    CREATE TABLE IF NOT EXISTS user_skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      skill_id INTEGER NOT NULL,
      level INTEGER NOT NULL DEFAULT 0 CHECK(level >= 0 AND level <= 100),
      notes TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
      UNIQUE(user_id, skill_id)
    );

    -- Job roles
    CREATE TABLE IF NOT EXISTS job_roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'engineering'
    );

    -- Skills required for each job role
    CREATE TABLE IF NOT EXISTS job_role_skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_role_id INTEGER NOT NULL,
      skill_id INTEGER NOT NULL,
      required_level INTEGER NOT NULL DEFAULT 60 CHECK(required_level >= 0 AND required_level <= 100),
      weight REAL NOT NULL DEFAULT 1.0,
      FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
      UNIQUE(job_role_id, skill_id)
    );

    -- User tasks
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      due TEXT DEFAULT 'upcoming',
      priority TEXT DEFAULT 'medium',
      completed INTEGER DEFAULT 0,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Learning roadmaps
    CREATE TABLE IF NOT EXISTS learning_roadmaps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      job_role_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      progress_percent REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE
    );

    -- Roadmap tasks/steps
    CREATE TABLE IF NOT EXISTS roadmap_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roadmap_id INTEGER NOT NULL,
      skill_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      phase TEXT DEFAULT '',
      difficulty TEXT DEFAULT 'beginner',
      resource_url TEXT DEFAULT '',
      resource_title TEXT DEFAULT '',
      estimated_hours REAL DEFAULT 0,
      priority INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'done')),
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (roadmap_id) REFERENCES learning_roadmaps(id) ON DELETE CASCADE
    );

    -- Learning resources
    CREATE TABLE IF NOT EXISTS learning_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      skill_id INTEGER,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      url TEXT DEFAULT '#',
      type TEXT DEFAULT 'article',
      badge TEXT DEFAULT '',
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE SET NULL
    );

    -- Job description analyses
    CREATE TABLE IF NOT EXISTS jd_analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      job_description TEXT NOT NULL,
      extracted_skills TEXT DEFAULT '[]',
      matched_skills TEXT DEFAULT '[]',
      missing_skills TEXT DEFAULT '[]',
      match_percentage REAL DEFAULT 0,
      recommendations TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Resume files
    CREATE TABLE IF NOT EXISTS resume_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER DEFAULT 0,
      mime_type TEXT DEFAULT '',
      extracted_text TEXT DEFAULT '',
      extracted_skills TEXT DEFAULT '[]',
      analysis_result TEXT DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Skill checklist items
    CREATE TABLE IF NOT EXISTS skill_checklist_items (
      id TEXT PRIMARY KEY,
      skill_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
    );

    -- User's completed checklist items
    CREATE TABLE IF NOT EXISTS user_skill_checklist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      skill_id INTEGER NOT NULL,
      checklist_item_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
      FOREIGN KEY (checklist_item_id) REFERENCES skill_checklist_items(id) ON DELETE CASCADE,
      UNIQUE(user_id, skill_id, checklist_item_id)
    );

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_user_skills_user ON user_skills(user_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_user ON tasks(user_id);
    CREATE INDEX IF NOT EXISTS idx_roadmaps_user ON learning_roadmaps(user_id);
    CREATE INDEX IF NOT EXISTS idx_roadmap_tasks_roadmap ON roadmap_tasks(roadmap_id);
    CREATE INDEX IF NOT EXISTS idx_job_role_skills_role ON job_role_skills(job_role_id);
    CREATE INDEX IF NOT EXISTS idx_jd_analyses_user ON jd_analyses(user_id);
    CREATE INDEX IF NOT EXISTS idx_resume_files_user ON resume_files(user_id);
    CREATE INDEX IF NOT EXISTS idx_checklist_items_skill ON skill_checklist_items(skill_id);
    CREATE INDEX IF NOT EXISTS idx_user_checklist_user_skill ON user_skill_checklist(user_id, skill_id);
  `);

  // Sync / populate master checklist items
  populateChecklistItems(db);

  console.log('✅ Database migrations completed successfully.');
  closeDb();
}

function populateChecklistItems(db) {
  try {
    const { skillCatalog } = require('./skillCatalog');
    const getSkill = db.prepare('SELECT id FROM skills WHERE name = ? COLLATE NOCASE');
    const upsertItem = db.prepare(`
      INSERT INTO skill_checklist_items (id, skill_id, text, sort_order)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        skill_id = excluded.skill_id,
        text = excluded.text,
        sort_order = excluded.sort_order
    `);

    const syncTx = db.transaction(() => {
      let count = 0;
      for (const catSkill of skillCatalog) {
        const match = getSkill.get(catSkill.name);
        if (match) {
          catSkill.checklist.forEach((item, idx) => {
            upsertItem.run(item.id, match.id, item.text, idx + 1);
            count++;
          });
        }
      }
      return count;
    });

    const totalSynced = syncTx();
    console.log(`📋 Synced ${totalSynced} skill checklist items into database.`);
  } catch (err) {
    console.warn('Notice: Could not sync checklist items during migration:', err.message);
  }
}

module.exports = { migrate, populateChecklistItems };

migrate();
