const db = require('../config/db');

function calculateSkillGap(userId, jobRoleId) {
  const role = db.get('SELECT * FROM job_roles WHERE id = ?', [jobRoleId]);
  if (!role) {
    const err = new Error('Job role not found');
    err.statusCode = 404;
    throw err;
  }

  // Required skills for role
  const requiredSkills = db.query(`
    SELECT jrs.skill_id, s.name, s.category, s.icon, jrs.required_level, jrs.weight
    FROM job_role_skills jrs
    JOIN skills s ON s.id = jrs.skill_id
    WHERE jrs.job_role_id = ?
    ORDER BY jrs.weight DESC
  `, [jobRoleId]);

  // User's current skills
  const userSkills = db.query(`
    SELECT us.skill_id, us.level
    FROM user_skills us
    WHERE us.user_id = ?
  `, [userId]);

  const userSkillMap = new Map();
  userSkills.forEach(us => userSkillMap.set(us.skill_id, us.level));

  let totalWeight = 0;
  let achievedWeight = 0;
  const analysis = requiredSkills.map(req => {
    const currentLevel = userSkillMap.get(req.skill_id) || 0;
    const gap = Math.max(0, req.required_level - currentLevel);
    const weight = req.weight || 1;
    totalWeight += weight;

    // Pro-rated achieved weight based on current vs required
    const ratio = Math.min(1, currentLevel / (req.required_level || 1));
    achievedWeight += ratio * weight;

    const statusLower = currentLevel >= req.required_level ? 'met' : (currentLevel > 0 ? 'partial' : 'missing');
    return {
      skillId: req.skill_id,
      skill_id: req.skill_id,
      name: req.name,
      skill_name: req.name,
      category: req.category,
      icon: req.icon,
      requiredLevel: req.required_level,
      required_level: req.required_level,
      currentLevel,
      current_level: currentLevel,
      user_level: currentLevel,
      gap,
      weight,
      status: statusLower,
      statusDisplay: statusLower === 'met' ? 'Met' : (statusLower === 'partial' ? 'In Progress' : 'Missing'),
    };
  });

  const readinessScore = totalWeight > 0 ? Math.round((achievedWeight / totalWeight) * 100) : 0;
  const missingCount = analysis.filter(a => a.status === 'missing').length;
  const inProgressCount = analysis.filter(a => a.status === 'partial').length;
  const metCount = analysis.filter(a => a.status === 'met').length;

  const strengths = analysis.filter(a => a.status === 'met');
  const partial = analysis.filter(a => a.status === 'partial');
  const missing = analysis.filter(a => a.status === 'missing');

  const roleObj = {
    id: role.id,
    title: role.title,
    category: role.category,
    description: role.description,
  };

  return {
    role: roleObj,
    jobRole: roleObj,
    overallMatch: readinessScore,
    readinessScore,
    strengths,
    partial,
    missing,
    stats: {
      totalRequired: requiredSkills.length,
      metCount,
      inProgressCount,
      missingCount,
    },
    skills: analysis,
  };
}

module.exports = {
  calculateSkillGap,
};
