const db = require('../config/db');
const { normalizeSkillName } = require('../utils/normalizer');
const { MASTER_SKILL_CATALOG } = require('../../database/skillCatalog');

function getCatalog() {
  return db.query('SELECT * FROM skills ORDER BY category, name');
}

function getUserSkills(userId) {
  return db.query(`
    SELECT us.id, us.skill_id, s.name, s.category, s.icon, s.color, us.level, us.notes, us.updated_at
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
    ORDER BY us.level DESC, s.name ASC
  `, [userId]);
}

function addOrUpdateSkill(userId, payload) {
  const skill_id = payload.skill_id || payload.skillId;
  const name = payload.name || payload.skill_name || payload.title;
  const level = payload.level !== undefined ? payload.level : 0;
  const notes = payload.notes || '';
  const category = payload.category || 'tools';

  let targetSkill = null;
  if (skill_id) {
    targetSkill = db.get('SELECT * FROM skills WHERE id = ?', [skill_id]);
  }
  if (!targetSkill && name) {
    const norm = normalizeSkillName(name) || name.trim();
    targetSkill = db.get('SELECT * FROM skills WHERE LOWER(name) = LOWER(?)', [norm]) ||
                  db.get('SELECT * FROM skills WHERE LOWER(name) = LOWER(?)', [name.trim()]);
    if (!targetSkill) {
      // Auto-insert custom skill into master catalog so user input persists
      const res = db.run(
        'INSERT INTO skills (name, category, icon, color) VALUES (?, ?, ?, ?)',
        [name.trim(), category, '💻', '#6366f1']
      );
      targetSkill = db.get('SELECT * FROM skills WHERE id = ?', [res.lastInsertRowid]);
    }
  }

  if (!targetSkill) {
    const err = new Error('Skill not found in master catalog');
    err.statusCode = 404;
    throw err;
  }

  const existing = db.get('SELECT * FROM user_skills WHERE user_id = ? AND skill_id = ?', [userId, targetSkill.id]);
  const boundedLevel = Math.max(0, Math.min(100, Math.round(Number(level) || 0)));

  if (existing) {
    db.run(
      'UPDATE user_skills SET level = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [boundedLevel, notes || existing.notes, existing.id]
    );
  } else {
    db.run(
      'INSERT INTO user_skills (user_id, skill_id, level, notes) VALUES (?, ?, ?, ?)',
      [userId, targetSkill.id, boundedLevel, notes]
    );
  }

  return db.get(`
    SELECT us.id, us.skill_id, s.name, s.category, s.icon, s.color, us.level, us.notes
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ? AND us.skill_id = ?
  `, [userId, targetSkill.id]);
}

function deleteSkill(userId, userSkillId) {
  const existing = db.get('SELECT * FROM user_skills WHERE id = ? AND user_id = ?', [userSkillId, userId]);
  if (!existing) {
    const err = new Error('Skill record not found or does not belong to user');
    err.statusCode = 404;
    throw err;
  }
  db.run('DELETE FROM user_skills WHERE id = ?', [userSkillId]);
  return { deleted: true };
}

function findSkillByIdOrSlug(idOrSlug) {
  if (!isNaN(idOrSlug)) {
    return db.get('SELECT * FROM skills WHERE id = ?', [Number(idOrSlug)]);
  }
  const decoded = decodeURIComponent(idOrSlug).trim();
  const slugLike = decoded.replace(/-/g, ' ');
  return db.get('SELECT * FROM skills WHERE LOWER(name) = LOWER(?)', [decoded]) ||
         db.get('SELECT * FROM skills WHERE LOWER(name) = LOWER(?)', [slugLike]);
}

function getSkillChecklist(userId, skillParam) {
  const skill = findSkillByIdOrSlug(skillParam);
  if (!skill) {
    const err = new Error(`Skill '${skillParam}' not found`);
    err.statusCode = 404;
    throw err;
  }

  // Ensure items exist
  let items = db.query(
    'SELECT id, title, tier, sort_order FROM skill_checklist_items WHERE skill_id = ? ORDER BY sort_order ASC',
    [skill.id]
  );

  // If no items in DB, dynamically populate from MASTER_SKILL_CATALOG
  if (items.length === 0) {
    const catEntry = MASTER_SKILL_CATALOG.find(c => c.name.toLowerCase() === skill.name.toLowerCase());
    if (catEntry && catEntry.milestones) {
      catEntry.milestones.forEach((m, idx) => {
        db.run(
          'INSERT INTO skill_checklist_items (skill_id, title, tier, sort_order) VALUES (?, ?, ?, ?)',
          [skill.id, m.title, m.tier || 'beginner', idx + 1]
        );
      });
      items = db.query(
        'SELECT id, title, tier, sort_order FROM skill_checklist_items WHERE skill_id = ? ORDER BY sort_order ASC',
        [skill.id]
      );
    }
  }

  // Get user completion states
  const completions = db.query(
    'SELECT checklist_item_id FROM user_skill_checklist WHERE user_id = ? AND skill_id = ?',
    [userId, skill.id]
  );
  const completedSet = new Set(completions.map(c => c.checklist_item_id));

  const checklist = items.map(item => ({
    id: item.id,
    title: item.title,
    tier: item.tier,
    sort_order: item.sort_order,
    completed: completedSet.has(item.id),
  }));

  const total = checklist.length;
  const completed = checklist.filter(c => c.completed).length;
  const proficiency = total > 0 ? Math.round((completed / total) * 100) : 0;

  let levelName = 'Beginner';
  if (proficiency >= 80) levelName = 'Advanced';
  else if (proficiency >= 50) levelName = 'Intermediate';

  return {
    skill: {
      id: skill.id,
      name: skill.name,
      category: skill.category,
      icon: skill.icon,
      color: skill.color,
    },
    checklist,
    summary: {
      total,
      completed,
      proficiency,
      level: levelName,
    }
  };
}

function updateSkillChecklist(userId, skillParam, completedItemIds) {
  const skill = findSkillByIdOrSlug(skillParam);
  if (!skill) {
    const err = new Error(`Skill '${skillParam}' not found`);
    err.statusCode = 404;
    throw err;
  }

  const allItems = db.query('SELECT id FROM skill_checklist_items WHERE skill_id = ?', [skill.id]);
  const validIds = new Set(allItems.map(i => String(i.id)));
  const idsToMark = (completedItemIds || []).map(id => String(id)).filter(id => validIds.has(id));

  // Perform inside transaction
  db.run('DELETE FROM user_skill_checklist WHERE user_id = ? AND skill_id = ?', [userId, skill.id]);
  idsToMark.forEach(itemId => {
    db.run(
      'INSERT INTO user_skill_checklist (user_id, skill_id, checklist_item_id) VALUES (?, ?, ?)',
      [userId, skill.id, itemId]
    );
  });

  const total = allItems.length;
  const completed = idsToMark.length;
  const proficiency = total > 0 ? Math.round((completed / total) * 100) : 0;

  let levelName = 'Beginner';
  if (proficiency >= 80) levelName = 'Advanced';
  else if (proficiency >= 50) levelName = 'Intermediate';

  // Sync to user_skills
  const existingUserSkill = db.get('SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ?', [userId, skill.id]);
  if (existingUserSkill) {
    db.run(
      'UPDATE user_skills SET level = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [proficiency, existingUserSkill.id]
    );
  } else {
    db.run(
      'INSERT INTO user_skills (user_id, skill_id, level, notes) VALUES (?, ?, ?, ?)',
      [userId, skill.id, proficiency, 'Assessed via milestone checklist']
    );
  }

  return {
    skillId: skill.id,
    skillName: skill.name,
    total,
    completed,
    proficiency,
    level: levelName,
    completedItemIds: idsToMark,
  };
}

module.exports = {
  getCatalog,
  getUserSkills,
  addOrUpdateSkill,
  deleteSkill,
  getSkillChecklist,
  updateSkillChecklist,
};
