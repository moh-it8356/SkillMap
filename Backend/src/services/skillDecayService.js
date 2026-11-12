const db = require('../config/db');

function getSkillDecayAnalysis(userId) {
  const userSkills = db.query(`
    SELECT us.id, s.name, s.category, s.icon, us.level, us.updated_at
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
    ORDER BY us.updated_at ASC
  `, [userId]);

  const now = new Date();

  return userSkills.map(s => {
    const lastUpdated = s.updated_at ? new Date(s.updated_at) : now;
    const daysSince = Math.max(0, Math.floor((now - lastUpdated) / (1000 * 60 * 60 * 24)));

    // For every 30 days without practice, estimate a 5% decay
    const decayPercent = Math.min(30, Math.floor(daysSince / 30) * 5);
    const retainedLevel = Math.max(10, s.level - decayPercent);

    let status = 'Fresh & Active 🟢';
    if (decayPercent >= 15) {
      status = 'Needs Review 🔴';
    } else if (decayPercent > 0) {
      status = 'Slight Decay 🟡';
    }

    return {
      skillId: s.id,
      name: s.name,
      category: s.category,
      icon: s.icon,
      originalLevel: s.level,
      retainedLevel,
      daysSinceLastPractice: daysSince,
      decayPercent,
      status,
      recommendedAction: decayPercent > 0 ? `Complete 1 refresher task in ${s.name} to restore 100% confidence.` : 'Skill is freshly practiced.',
    };
  });
}

module.exports = {
  getSkillDecayAnalysis,
};
