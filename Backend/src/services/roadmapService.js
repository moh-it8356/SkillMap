const db = require('../config/db');

function getActiveRoadmap(userId) {
  const roadmap = db.get(`
    SELECT lr.*, jr.title as role_title, jr.category as role_category
    FROM learning_roadmaps lr
    JOIN job_roles jr ON jr.id = lr.job_role_id
    WHERE lr.user_id = ? AND lr.status = 'active'
    ORDER BY lr.created_at DESC LIMIT 1
  `, [userId]);

  if (!roadmap) {
    return null;
  }

  const tasks = db.query(`
    SELECT * FROM roadmap_tasks
    WHERE roadmap_id = ?
    ORDER BY sort_order ASC
  `, [roadmap.id]);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'done').length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    ...roadmap,
    progress_percent: progressPercent,
    totalTasks: total,
    completedTasks: completed,
    tasks,
  };
}

function generateRoadmap(userId, jobRoleId) {
  const role = db.get('SELECT * FROM job_roles WHERE id = ?', [jobRoleId]);
  if (!role) {
    const err = new Error('Job role not found');
    err.statusCode = 404;
    throw err;
  }

  // Deactivate any previous roadmaps for this user
  db.run("UPDATE learning_roadmaps SET status = 'archived' WHERE user_id = ? AND status = 'active'", [userId]);

  // Insert new roadmap
  const res = db.run(
    "INSERT INTO learning_roadmaps (user_id, job_role_id, title, status, progress_percent) VALUES (?, ?, ?, 'active', 0)",
    [userId, role.id, `${role.title} Career Path`]
  );
  const roadmapId = res.lastInsertRowid;

  // Retrieve required skills and generate roadmap phases
  const reqSkills = db.query(`
    SELECT s.name, jrs.required_level, jrs.weight
    FROM job_role_skills jrs
    JOIN skills s ON s.id = jrs.skill_id
    WHERE jrs.job_role_id = ?
    ORDER BY jrs.weight DESC
  `, [role.id]);

  // Seed tasks based on required skills
  let order = 1;
  reqSkills.forEach((s, idx) => {
    const phaseNum = Math.floor(idx / 2) + 1;
    db.run(`
      INSERT INTO roadmap_tasks (
        roadmap_id, skill_name, title, description, phase, difficulty, estimated_hours, status, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `, [
      roadmapId,
      s.name,
      `Master Fundamentals of ${s.name}`,
      `Core syntax, standard workflows, and best practices for ${s.name}`,
      `Phase ${phaseNum}`,
      s.required_level > 70 ? 'Advanced' : (s.required_level > 50 ? 'Intermediate' : 'Beginner'),
      12,
      order++
    ]);

    db.run(`
      INSERT INTO roadmap_tasks (
        roadmap_id, skill_name, title, description, phase, difficulty, estimated_hours, status, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `, [
      roadmapId,
      s.name,
      `Hands-on Real World Project: ${s.name}`,
      `Build and document an end-to-end practical application showcasing ${s.name}`,
      `Phase ${phaseNum}`,
      s.required_level > 70 ? 'Advanced' : 'Intermediate',
      20,
      order++
    ]);
  });

  return getActiveRoadmap(userId);
}

function updateRoadmapTaskStatus(userId, taskId, newStatus) {
  // Validate ownership
  const task = db.get(`
    SELECT rt.*, lr.user_id, lr.id as r_id
    FROM roadmap_tasks rt
    JOIN learning_roadmaps lr ON lr.id = rt.roadmap_id
    WHERE rt.id = ?
  `, [taskId]);

  if (!task) {
    const err = new Error('Roadmap task not found');
    err.statusCode = 404;
    throw err;
  }

  if (task.user_id !== userId) {
    const err = new Error('Access denied: cannot modify another user\'s roadmap task');
    err.statusCode = 403;
    throw err;
  }

  const validStatuses = ['pending', 'active', 'done'];
  const status = validStatuses.includes(newStatus) ? newStatus : (task.status === 'done' ? 'pending' : 'done');
  const completedAt = status === 'done' ? new Date().toISOString() : null;

  db.run('UPDATE roadmap_tasks SET status = ?, completed_at = ? WHERE id = ?', [status, completedAt, taskId]);

  // Recalculate roadmap progress
  const allTasks = db.query('SELECT status FROM roadmap_tasks WHERE roadmap_id = ?', [task.r_id]);
  const total = allTasks.length;
  const completed = allTasks.filter(t => t.status === 'done').length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  db.run('UPDATE learning_roadmaps SET progress_percent = ? WHERE id = ?', [progressPercent, task.r_id]);

  const pending = Math.max(0, total - completed);
  const roadmapStats = {
    progressPercent,
    done: completed,
    total,
    pending,
  };
  const taskService = require('./taskService');
  const overallStats = taskService.calculateOverallTaskProgress(userId);

  return {
    taskId,
    status,
    completedAt,
    roadmapId: task.r_id,
    roadmapStats,
    overallStats,
    roadmapProgressPercent: progressPercent,
    progressPercent,
    totalTasks: total,
    completedTasks: completed,
    task: { ...task, status, completed_at: completedAt },
  };
}

module.exports = {
  getActiveRoadmap,
  generateRoadmap,
  updateRoadmapTaskStatus,
};
