const { getDb } = require('../database/connection');

// Helper to compute overall user task statistics
function calculateUserTaskStats(db, userId) {
  const userTasks = db.prepare('SELECT completed FROM tasks WHERE user_id = ?').all(userId);
  const userTotal = userTasks.length;
  const userCompleted = userTasks.filter(t => t.completed).length;
  const userPending = userTotal - userCompleted;
  const userProgress = userTotal > 0 ? Math.round((userCompleted / userTotal) * 100) : 0;

  // Active roadmap tasks
  const activeRoadmap = db.prepare(
    "SELECT id FROM learning_roadmaps WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(userId);

  let rmTotal = 0;
  let rmCompleted = 0;
  if (activeRoadmap) {
    const rmTasks = db.prepare('SELECT status FROM roadmap_tasks WHERE roadmap_id = ?').all(activeRoadmap.id);
    rmTotal = rmTasks.length;
    rmCompleted = rmTasks.filter(t => t.status === 'done').length;
  }

  const grandTotal = userTotal + rmTotal;
  const grandCompleted = userCompleted + rmCompleted;
  const grandPending = grandTotal - grandCompleted;
  const overallProgress = grandTotal > 0 ? Math.round((grandCompleted / grandTotal) * 100) : 0;

  return {
    tasks: {
      total: userTotal,
      completed: userCompleted,
      pending: userPending,
      progressPercent: userProgress,
    },
    roadmap: {
      total: rmTotal,
      completed: rmCompleted,
      pending: rmTotal - rmCompleted,
      progressPercent: rmTotal > 0 ? Math.round((rmCompleted / rmTotal) * 100) : 0,
    },
    overall: {
      totalTasks: grandTotal,
      completedTasks: grandCompleted,
      remainingTasks: grandPending,
      overallProgress,
    },
  };
}

// GET /api/tasks
function getTasks(req, res, next) {
  try {
    const db = getDb();
    const tasks = db.prepare(`
      SELECT * FROM tasks WHERE user_id = ? ORDER BY completed ASC, created_at DESC
    `).all(req.userId);

    const stats = calculateUserTaskStats(db, req.userId);

    res.json({
      tasks,
      stats: stats.tasks,
      overallStats: stats.overall,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/tasks
function addTask(req, res, next) {
  try {
    const { name, description, due, priority } = req.body;
    const db = getDb();

    const result = db.prepare(`
      INSERT INTO tasks (user_id, name, description, due, priority, completed)
      VALUES (?, ?, ?, ?, ?, 0)
    `).run(req.userId, name, description || '', due || 'upcoming', priority || 'medium');

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
    const stats = calculateUserTaskStats(db, req.userId);

    res.status(201).json({
      message: 'Task created.',
      task,
      stats: stats.tasks,
      overallStats: stats.overall,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/tasks/:id
function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, due, priority } = req.body;
    const db = getDb();

    const existing = db.prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    db.prepare(`
      UPDATE tasks SET name = ?, description = ?, due = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(name, description || '', due || 'upcoming', priority || 'medium', id, req.userId);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    const stats = calculateUserTaskStats(db, req.userId);

    res.json({
      message: 'Task updated.',
      task,
      stats: stats.tasks,
      overallStats: stats.overall,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/tasks/:id/toggle
function toggleTask(req, res, next) {
  try {
    const { id } = req.params;
    const db = getDb();

    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    const newCompleted = task.completed ? 0 : 1;
    const completedAt = newCompleted ? new Date().toISOString() : null;

    db.prepare(`
      UPDATE tasks SET completed = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(newCompleted, completedAt, id, req.userId);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    const stats = calculateUserTaskStats(db, req.userId);

    res.json({
      message: newCompleted ? 'Task completed!' : 'Task marked as pending.',
      task: updated,
      stats: stats.tasks,
      overallStats: stats.overall,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/tasks/:id
function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    const db = getDb();

    const task = db.prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?').get(id, req.userId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, req.userId);
    const stats = calculateUserTaskStats(db, req.userId);

    res.json({
      message: 'Task deleted.',
      stats: stats.tasks,
      overallStats: stats.overall,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getTasks, addTask, updateTask, toggleTask, deleteTask };
