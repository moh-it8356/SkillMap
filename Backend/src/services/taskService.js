const db = require('../config/db');

function calculateOverallTaskProgress(userId) {
  const userTasks = db.query('SELECT completed FROM tasks WHERE user_id = ?', [userId]);
  const activeRoadmap = db.get("SELECT id FROM learning_roadmaps WHERE user_id = ? AND status = 'active'", [userId]);
  let rmTasks = [];
  if (activeRoadmap) {
    rmTasks = db.query('SELECT status FROM roadmap_tasks WHERE roadmap_id = ?', [activeRoadmap.id]);
  }

  const uTotal = userTasks.length;
  const uCompleted = userTasks.filter(t => t.completed === 1).length;

  const rmTotal = rmTasks.length;
  const rmCompleted = rmTasks.filter(t => t.status === 'done').length;

  const totalTasks = uTotal + rmTotal;
  const completedTasks = uCompleted + rmCompleted;
  const remainingTasks = Math.max(0, totalTasks - completedTasks);
  const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalTasks,
    completedTasks,
    remainingTasks,
    overallProgress,
    userTasks: { total: uTotal, completed: uCompleted, pending: uTotal - uCompleted },
    roadmapTasks: { total: rmTotal, completed: rmCompleted, pending: rmTotal - rmCompleted },
  };
}

function getUserTasks(userId, filter = 'all') {
  let sql = 'SELECT * FROM tasks WHERE user_id = ?';
  const params = [userId];

  if (filter === 'completed') {
    sql += ' AND completed = 1';
  } else if (filter === 'pending') {
    sql += ' AND completed = 0';
  } else if (filter === 'today') {
    sql += " AND due = 'today'";
  }

  sql += ' ORDER BY completed ASC, created_at DESC';
  const tasks = db.query(sql, params);
  const stats = calculateOverallTaskProgress(userId);

  return { tasks, stats };
}

function createTask(userId, { name, description = '', due = 'today', priority = 'medium' }) {
  const res = db.run(
    'INSERT INTO tasks (user_id, name, description, due, priority, completed) VALUES (?, ?, ?, ?, ?, 0)',
    [userId, name.trim(), (description || '').trim(), due || 'today', priority || 'medium']
  );

  const task = db.get('SELECT * FROM tasks WHERE id = ?', [res.lastInsertRowid]);
  const stats = calculateOverallTaskProgress(userId);

  return { task, stats };
}

function updateTask(userId, taskId, { name, description, due, priority, completed }) {
  const existing = db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
  if (!existing) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }

  const updatedName = name !== undefined ? name.trim() : existing.name;
  const updatedDesc = description !== undefined ? description.trim() : existing.description;
  const updatedDue = due !== undefined ? due : existing.due;
  const updatedPri = priority !== undefined ? priority : existing.priority;
  const updatedComp = completed !== undefined ? (completed ? 1 : 0) : existing.completed;
  const completedAt = updatedComp === 1 ? (existing.completed_at || new Date().toISOString()) : null;

  db.run(`
    UPDATE tasks
    SET name = ?, description = ?, due = ?, priority = ?, completed = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, [updatedName, updatedDesc, updatedDue, updatedPri, updatedComp, completedAt, taskId]);

  const task = db.get('SELECT * FROM tasks WHERE id = ?', [taskId]);
  const stats = calculateOverallTaskProgress(userId);

  return { task, stats };
}

function deleteTask(userId, taskId) {
  const existing = db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
  if (!existing) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }

  db.run('DELETE FROM tasks WHERE id = ?', [taskId]);
  const stats = calculateOverallTaskProgress(userId);

  return { deleted: true, stats };
}

function toggleTask(userId, taskId) {
  const existing = db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
  if (!existing) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }

  const newCompleted = existing.completed === 1 ? 0 : 1;
  const completedAt = newCompleted === 1 ? new Date().toISOString() : null;

  db.run('UPDATE tasks SET completed = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
    newCompleted,
    completedAt,
    taskId,
  ]);

  const task = db.get('SELECT * FROM tasks WHERE id = ?', [taskId]);
  const stats = calculateOverallTaskProgress(userId);

  return { task, stats };
}

module.exports = {
  calculateOverallTaskProgress,
  getUserTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
};
