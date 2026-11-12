const db = require('../config/db');

function getVerifications(userId) {
  const skills = db.query(`
    SELECT us.id, s.name, s.category, s.icon, us.level, us.updated_at
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
    ORDER BY us.level DESC
  `, [userId]);

  return skills.map(s => {
    let status = 'Unverified';
    let badge = 'Beginner';
    if (s.level >= 80) {
      status = 'Verified Expert';
      badge = 'Gold Badge 🥇';
    } else if (s.level >= 50) {
      status = 'Verified Intermediate';
      badge = 'Silver Badge 🥈';
    } else if (s.level > 0) {
      status = 'Assessed';
      badge = 'Bronze Badge 🥉';
    }
    return {
      skillId: s.id,
      name: s.name,
      category: s.category,
      icon: s.icon,
      level: s.level,
      status,
      badge,
      verifiedAt: s.updated_at,
    };
  });
}

module.exports = {
  getVerifications,
};
