const db = require('../config/db');

function getStudentDetails(userId) {
  const user = db.get('SELECT id, name, email, college, year, branch, bio, role, created_at FROM users WHERE id = ?', [userId]);
  if (!user) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }

  // Summary counts
  const skillsCount = db.get('SELECT COUNT(*) as count FROM user_skills WHERE user_id = ?', [userId]).count;
  const tasksCount = db.get('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?', [userId]).count;
  const activeRoadmap = db.get("SELECT id, title, progress_percent FROM learning_roadmaps WHERE user_id = ? AND status = 'active'", [userId]);

  return {
    ...user,
    stats: {
      skillsCount,
      tasksCount,
      roadmapTitle: activeRoadmap ? activeRoadmap.title : null,
      roadmapProgress: activeRoadmap ? activeRoadmap.progress_percent : 0,
    }
  };
}

function listStudents({ limit = 20, offset = 0, search = '' }) {
  let sql = "SELECT id, name, email, college, year, branch, role, created_at FROM users WHERE role = 'student'";
  const params = [];

  if (search) {
    sql += ' AND (name LIKE ? OR email LIKE ? OR college LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const students = db.query(sql, params);
  const total = db.get("SELECT COUNT(*) as total FROM users WHERE role = 'student'").total;

  return { students, total };
}

module.exports = {
  getStudentDetails,
  listStudents,
};
