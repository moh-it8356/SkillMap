const { getDb } = require('../database/connection');

// GET /api/skills/catalog — master skill list
function getCatalog(req, res, next) {
  try {
    const db = getDb();
    const skills = db.prepare('SELECT * FROM skills ORDER BY category, name').all();
    res.json({ skills });
  } catch (err) {
    next(err);
  }
}

// GET /api/skills/user — current user's assessed skills
function getUserSkills(req, res, next) {
  try {
    const db = getDb();
    const skills = db.prepare(`
      SELECT us.id, us.skill_id, s.name, s.category, s.icon, s.color,
             us.level, us.notes, us.created_at, us.updated_at
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ?
      ORDER BY us.level DESC
    `).all(req.userId);

    res.json({ skills });
  } catch (err) {
    next(err);
  }
}

// POST /api/skills/user — add or update a user skill
function addOrUpdateUserSkill(req, res, next) {
  try {
    const { skill_id, skill_name, category, level, notes } = req.body;
    const db = getDb();

    let finalSkillId = skill_id;

    // If skill_name provided but no skill_id, find or create the skill
    if (!finalSkillId && skill_name) {
      const existing = db.prepare('SELECT id FROM skills WHERE name = ?').get(skill_name);
      if (existing) {
        finalSkillId = existing.id;
      } else {
        // Create new skill in catalog
        const icons = { web: '💻', data: '📊', tools: '🔧', soft: '💬', other: '⭐' };
        const colors = { web: '#cffafe', data: '#d1fae5', tools: '#fef3c7', soft: '#ede9fe', other: '#f1f5f9' };
        const cat = category || 'other';
        const result = db.prepare('INSERT INTO skills (name, category, icon, color) VALUES (?, ?, ?, ?)')
          .run(skill_name, cat, icons[cat] || '⭐', colors[cat] || '#f1f5f9');
        finalSkillId = result.lastInsertRowid;
      }
    }

    if (!finalSkillId) {
      return res.status(400).json({ error: 'skill_id or skill_name is required.' });
    }

    // Upsert user skill
    const existingUserSkill = db.prepare(
      'SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ?'
    ).get(req.userId, finalSkillId);

    if (existingUserSkill) {
      db.prepare(`
        UPDATE user_skills SET level = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(level, notes || '', existingUserSkill.id);
    } else {
      db.prepare(`
        INSERT INTO user_skills (user_id, skill_id, level, notes)
        VALUES (?, ?, ?, ?)
      `).run(req.userId, finalSkillId, level, notes || '');
    }

    // Return the updated skill
    const skill = db.prepare(`
      SELECT us.id, us.skill_id, s.name, s.category, s.icon, s.color,
             us.level, us.notes, us.updated_at
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ? AND us.skill_id = ?
    `).get(req.userId, finalSkillId);

    res.json({ message: 'Skill saved.', skill });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/skills/user/:id
function removeUserSkill(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;

    const skill = db.prepare('SELECT id FROM user_skills WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!skill) {
      return res.status(404).json({ error: 'Skill not found.' });
    }

    db.prepare('DELETE FROM user_skills WHERE id = ? AND user_id = ?').run(id, req.userId);
    res.json({ message: 'Skill removed.' });
  } catch (err) {
    next(err);
  }
}

function findSkillByIdOrSlug(db, skillIdentifier) {
  // 1. Try by numeric ID
  if (/^\d+$/.test(skillIdentifier)) {
    const byId = db.prepare('SELECT * FROM skills WHERE id = ?').get(parseInt(skillIdentifier, 10));
    if (byId) return byId;
  }

  // 2. Try by exact name (case-insensitive)
  const byName = db.prepare('SELECT * FROM skills WHERE name = ? COLLATE NOCASE').get(skillIdentifier);
  if (byName) return byName;

  // 3. Try matching normalized slug against skill name or skillCatalog id
  try {
    const { skillCatalog } = require('../database/skillCatalog');
    const catMatch = skillCatalog.find(c =>
      c.id.toLowerCase() === String(skillIdentifier).toLowerCase() ||
      c.name.toLowerCase() === String(skillIdentifier).toLowerCase()
    );
    if (catMatch) {
      const byCatName = db.prepare('SELECT * FROM skills WHERE name = ? COLLATE NOCASE').get(catMatch.name);
      if (byCatName) return byCatName;
    }
  } catch (e) {}

  // 4. Fallback search by slugified name in DB
  const allSkills = db.prepare('SELECT * FROM skills').all();
  const slugifiedTarget = String(skillIdentifier).toLowerCase().replace(/[^a-z0-9]/g, '');
  return allSkills.find(s => s.name.toLowerCase().replace(/[^a-z0-9]/g, '') === slugifiedTarget) || null;
}

// GET /api/skills/:skillId/checklist - Fetch skill checklist and user's completion states
function getSkillChecklist(req, res, next) {
  try {
    const db = getDb();
    const { skillId } = req.params;
    const userId = req.userId;

    const skill = findSkillByIdOrSlug(db, skillId);
    if (!skill) {
      return res.status(404).json({ success: false, error: 'Skill not found.' });
    }

    // Get checklist items from DB
    let items = db.prepare(`
      SELECT id, text, sort_order
      FROM skill_checklist_items
      WHERE skill_id = ?
      ORDER BY sort_order ASC
    `).all(skill.id);

    // If items missing from DB, auto-populate from skillCatalog
    if (items.length === 0) {
      try {
        const { skillCatalog } = require('../database/skillCatalog');
        const catSkill = skillCatalog.find(c => c.name.toLowerCase() === skill.name.toLowerCase());
        if (catSkill) {
          const insertItem = db.prepare(`
            INSERT OR IGNORE INTO skill_checklist_items (id, skill_id, text, sort_order)
            VALUES (?, ?, ?, ?)
          `);
          catSkill.checklist.forEach((it, idx) => {
            insertItem.run(it.id, skill.id, it.text, idx + 1);
          });
          items = db.prepare(`
            SELECT id, text, sort_order
            FROM skill_checklist_items
            WHERE skill_id = ?
            ORDER BY sort_order ASC
          `).all(skill.id);
        }
      } catch (e) {}
    }

    // Get user's completed checklist items
    const completedRows = db.prepare(`
      SELECT checklist_item_id, completed
      FROM user_skill_checklist
      WHERE user_id = ? AND skill_id = ? AND completed = 1
    `).all(userId, skill.id);

    const completedSet = new Set(completedRows.map(r => r.checklist_item_id));

    const checklist = items.map(it => ({
      id: it.id,
      text: it.text,
      completed: completedSet.has(it.id)
    }));

    const totalItems = checklist.length;
    const completedItems = checklist.filter(i => i.completed).length;
    const proficiency = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    let level = 'Beginner';
    if (proficiency >= 80) level = 'Advanced';
    else if (proficiency >= 50) level = 'Intermediate';

    res.json({
      success: true,
      data: {
        skillId: skill.id,
        name: skill.name,
        category: skill.category,
        completedItems,
        totalItems,
        proficiency,
        level,
        checklist
      }
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/skills/:skillId/checklist - Save user checklist completion state and update proficiency
function updateSkillChecklist(req, res, next) {
  try {
    const db = getDb();
    const { skillId } = req.params;
    const userId = req.userId;
    const { completedItemIds } = req.body;

    if (!Array.isArray(completedItemIds)) {
      return res.status(400).json({ success: false, error: 'completedItemIds must be an array of item IDs.' });
    }

    const skill = findSkillByIdOrSlug(db, skillId);
    if (!skill) {
      return res.status(404).json({ success: false, error: 'Skill not found.' });
    }

    // Get all valid checklist items for this skill
    const validItems = db.prepare(`
      SELECT id FROM skill_checklist_items WHERE skill_id = ?
    `).all(skill.id);
    const validItemIds = new Set(validItems.map(i => i.id));

    // Validate that submitted item IDs belong to this skill
    for (const id of completedItemIds) {
      if (!validItemIds.has(id)) {
        return res.status(400).json({
          success: false,
          error: `Item ID '${id}' does not belong to skill '${skill.name}'.`
        });
      }
    }

    const completedSet = new Set(completedItemIds);
    const totalItems = validItems.length;
    const completedItems = validItems.filter(i => completedSet.has(i.id)).length;
    const proficiency = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    let level = 'Beginner';
    if (proficiency >= 80) level = 'Advanced';
    else if (proficiency >= 50) level = 'Intermediate';

    // Perform atomic transaction
    const updateTx = db.transaction(() => {
      const upsertChecklist = db.prepare(`
        INSERT INTO user_skill_checklist (user_id, skill_id, checklist_item_id, completed, updated_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id, skill_id, checklist_item_id) DO UPDATE SET
          completed = excluded.completed,
          updated_at = CURRENT_TIMESTAMP
      `);

      for (const item of validItems) {
        const isCompleted = completedSet.has(item.id) ? 1 : 0;
        upsertChecklist.run(userId, skill.id, item.id, isCompleted);
      }

      // Keep user_skills.level in sync with calculated checklist proficiency
      const existingUserSkill = db.prepare(`
        SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ?
      `).get(userId, skill.id);

      if (existingUserSkill) {
        db.prepare(`
          UPDATE user_skills
          SET level = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(proficiency, existingUserSkill.id);
      } else {
        db.prepare(`
          INSERT INTO user_skills (user_id, skill_id, level, notes)
          VALUES (?, ?, ?, '')
        `).run(userId, skill.id, proficiency);
      }
    });

    updateTx();

    res.json({
      success: true,
      message: 'Skill checklist saved successfully',
      data: {
        skillId: skill.id,
        name: skill.name,
        proficiency,
        completedItems,
        totalItems,
        level
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCatalog,
  getUserSkills,
  addOrUpdateUserSkill,
  removeUserSkill,
  getSkillChecklist,
  updateSkillChecklist
};
