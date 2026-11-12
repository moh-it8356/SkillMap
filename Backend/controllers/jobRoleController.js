const { getDb } = require('../database/connection');

// GET /api/jobroles — list all job roles
function getJobRoles(req, res, next) {
  try {
    const db = getDb();
    const roles = db.prepare('SELECT * FROM job_roles ORDER BY title').all();
    res.json({ roles });
  } catch (err) {
    next(err);
  }
}

// GET /api/jobroles/:id/analysis — skill gap analysis for a job role
function getSkillGapAnalysis(req, res, next) {
  try {
    const { id } = req.params;
    const db = getDb();

    // Get job role
    const role = db.prepare('SELECT * FROM job_roles WHERE id = ?').get(id);
    if (!role) {
      return res.status(404).json({ error: 'Job role not found.' });
    }

    // Get required skills for this role
    const requiredSkills = db.prepare(`
      SELECT jrs.*, s.name AS skill_name, s.category, s.icon, s.color
      FROM job_role_skills jrs
      JOIN skills s ON s.id = jrs.skill_id
      WHERE jrs.job_role_id = ?
      ORDER BY jrs.weight DESC
    `).all(id);

    // Get user's current skills
    const userSkills = db.prepare(`
      SELECT us.skill_id, us.level, s.name AS skill_name
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ?
    `).all(req.userId);

    const userSkillMap = {};
    for (const us of userSkills) {
      userSkillMap[us.skill_id] = us.level;
    }

    // Calculate skill gaps
    let totalWeightedRequired = 0;
    let totalWeightedAchieved = 0;

    const skillAnalysis = requiredSkills.map(rs => {
      const userLevel = userSkillMap[rs.skill_id] || 0;
      const gap = Math.max(0, rs.required_level - userLevel);
      const matchPercent = rs.required_level > 0
        ? Math.min(100, Math.round((userLevel / rs.required_level) * 100))
        : 100;

      const weight = rs.weight || 1;
      totalWeightedRequired += rs.required_level * weight;
      totalWeightedAchieved += Math.min(userLevel, rs.required_level) * weight;

      let status;
      if (userLevel === 0) {
        status = 'missing';
      } else if (userLevel >= rs.required_level) {
        status = 'met';
      } else {
        status = 'partial';
      }

      return {
        skill_id: rs.skill_id,
        skill_name: rs.skill_name,
        category: rs.category,
        icon: rs.icon,
        color: rs.color,
        required_level: rs.required_level,
        user_level: userLevel,
        gap,
        match_percent: matchPercent,
        weight: rs.weight,
        status,
      };
    });

    // Overall match percentage
    const overallMatch = totalWeightedRequired > 0
      ? Math.round((totalWeightedAchieved / totalWeightedRequired) * 100)
      : 0;

    // Categorize
    const strengths = skillAnalysis.filter(s => s.status === 'met');
    const partial = skillAnalysis.filter(s => s.status === 'partial');
    const missing = skillAnalysis.filter(s => s.status === 'missing');

    res.json({
      role,
      overallMatch,
      totalSkillsRequired: requiredSkills.length,
      strengthCount: strengths.length,
      partialCount: partial.length,
      missingCount: missing.length,
      skills: skillAnalysis,
      strengths,
      partial,
      missing,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getJobRoles, getSkillGapAnalysis };
