const fs = require('fs');
const path = require('path');
const db = require('../src/config/db');
const { MASTER_SKILL_CATALOG } = require('../database/skillCatalog');

function runMigration() {
  console.log('🔄 Running SkillMap database migrations...');

  const schemaPath = path.join(__dirname, '001_initial_schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  // Split and execute SQL statements
  const statements = schemaSql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  statements.forEach(stmt => {
    try {
      db.run(stmt);
    } catch (err) {
      // Ignore if table/index already exists
      if (!err.message.includes('already exists')) {
        console.warn('⚠️  Migration statement warning:', err.message);
      }
    }
  });

  console.log('✅ Base schema created/verified.');

  // Ensure schema compatibility for users and skill_checklist_items columns
  try {
    const userCols = db.query('PRAGMA table_info(users)');
    const userColNames = new Set(userCols.map(c => c.name));
    if (!userColNames.has('role')) {
      db.run("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'student'");
    }

    const cols = db.query('PRAGMA table_info(skill_checklist_items)');
    const colNames = new Set(cols.map(c => c.name));
    if (!colNames.has('title')) {
      db.run('ALTER TABLE skill_checklist_items ADD COLUMN title TEXT');
    }
    if (!colNames.has('tier')) {
      db.run("ALTER TABLE skill_checklist_items ADD COLUMN tier TEXT DEFAULT 'beginner'");
    }
    db.run('UPDATE skill_checklist_items SET title = text WHERE title IS NULL AND text IS NOT NULL');

    const resumeCols = db.query('PRAGMA table_info(resume_files)');
    const resumeColNames = new Set(resumeCols.map(c => c.name));
    if (!resumeColNames.has('match_data')) {
      db.run('ALTER TABLE resume_files ADD COLUMN match_data TEXT');
    }
  } catch (e) {}

  // Populate master skills and checklist items from MASTER_SKILL_CATALOG
  populateMasterCatalog();

  console.log('🎉 Database migration completed successfully!\n');
}

function populateMasterCatalog() {
  console.log('📦 Syncing Master Skill Catalog (75 skills & 465 curated milestones)...');

  MASTER_SKILL_CATALOG.forEach(skill => {
    // Upsert skill
    let existing = db.get('SELECT id FROM skills WHERE LOWER(name) = LOWER(?)', [skill.name]);
    let skillId = existing ? existing.id : null;

    if (!existing) {
      const res = db.run(
        'INSERT INTO skills (name, category, icon, color) VALUES (?, ?, ?, ?)',
        [skill.name, skill.category, skill.icon, skill.color]
      );
      skillId = res.lastInsertRowid;
    }

    // Upsert checklist items
    const milestones = skill.milestones || skill.checklist || [];
    if (milestones && milestones.length > 0) {
      const currentItems = db.query('SELECT title FROM skill_checklist_items WHERE skill_id = ?', [skillId]);
      const currentSet = new Set(currentItems.map(i => i.title.toLowerCase()));

      milestones.forEach((m, idx) => {
        const itemText = m.text || m.title || '';
        if (itemText && !currentSet.has(itemText.toLowerCase())) {
          db.run(
            'INSERT INTO skill_checklist_items (skill_id, title, tier, sort_order) VALUES (?, ?, ?, ?)',
            [skillId, itemText, m.tier || (idx > 4 ? 'advanced' : (idx > 2 ? 'intermediate' : 'beginner')), idx + 1]
          );
        }
      });
    }
  });

  const totalSkills = db.get('SELECT COUNT(*) as count FROM skills').count;
  const totalItems = db.get('SELECT COUNT(*) as count FROM skill_checklist_items').count;
  console.log(`✅ Master Catalog synced: ${totalSkills} skills, ${totalItems} milestone checklist items.`);
}

if (require.main === module) {
  runMigration();
}

module.exports = {
  runMigration,
  populateMasterCatalog,
};
