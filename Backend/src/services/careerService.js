const db = require('../config/db');

function listJobRoles() {
  const roles = db.query('SELECT * FROM job_roles ORDER BY category, title');
  return roles.map(role => {
    const skills = db.query(`
      SELECT s.name, jrs.required_level, jrs.weight
      FROM job_role_skills jrs
      JOIN skills s ON s.id = jrs.skill_id
      WHERE jrs.job_role_id = ?
    `, [role.id]);
    return { ...role, skills };
  });
}

function getJobRoleById(id) {
  const role = db.get('SELECT * FROM job_roles WHERE id = ?', [id]);
  if (!role) {
    const err = new Error('Job role not found');
    err.statusCode = 404;
    throw err;
  }
  const skills = db.query(`
    SELECT s.id, s.name, s.category, s.icon, jrs.required_level, jrs.weight
    FROM job_role_skills jrs
    JOIN skills s ON s.id = jrs.skill_id
    WHERE jrs.job_role_id = ?
    ORDER BY jrs.weight DESC
  `, [id]);
  return { ...role, skills };
}

module.exports = {
  listJobRoles,
  getJobRoleById,
};
