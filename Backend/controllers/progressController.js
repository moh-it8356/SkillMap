const { getDb } = require('../database/connection');

// GET /api/progress
function getProgress(req, res, next) {
  try {
    const db = getDb();

    // Get user skills
    const userSkills = db.prepare(`
      SELECT us.*, s.name, s.category, s.icon, s.color
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ?
      ORDER BY us.level DESC
    `).all(req.userId);

    // Get active roadmap progress & tasks
    const roadmap = db.prepare(`
      SELECT lr.*, jr.title AS role_title
      FROM learning_roadmaps lr
      JOIN job_roles jr ON jr.id = lr.job_role_id
      WHERE lr.user_id = ? AND lr.status = 'active'
      ORDER BY lr.created_at DESC LIMIT 1
    `).get(req.userId);

    let roadmapStats = { total: 0, done: 0, inProgress: 0, pending: 0, progressPercent: 0 };
    let roadmapTasksList = [];

    if (roadmap) {
      roadmapTasksList = db.prepare('SELECT skill_name, status, completed_at FROM roadmap_tasks WHERE roadmap_id = ?').all(roadmap.id);
      roadmapStats.total = roadmapTasksList.length;
      roadmapStats.done = roadmapTasksList.filter(t => t.status === 'done').length;
      roadmapStats.inProgress = roadmapTasksList.filter(t => t.status === 'in_progress').length;
      roadmapStats.pending = roadmapStats.total - roadmapStats.done;
      roadmapStats.progressPercent = roadmapStats.total > 0
        ? Math.round((roadmapStats.done / roadmapStats.total) * 100)
        : 0;
    }

    // Get user tasks stats
    const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(req.userId);
    const totalUserTasks = tasks.length;
    const completedUserTasks = tasks.filter(t => t.completed).length;
    const pendingUserTasks = totalUserTasks - completedUserTasks;

    // Formula: Progress Percentage = (Number of Completed Tasks / Total Number of Tasks) * 100
    const totalAllTasks = totalUserTasks + roadmapStats.total;
    const completedAllTasks = completedUserTasks + roadmapStats.done;
    const remainingAllTasks = totalAllTasks - completedAllTasks;
    const overallProgress = totalAllTasks > 0 ? Math.round((completedAllTasks / totalAllTasks) * 100) : 0;

    // Calculate Individual Skill Progress Percentage from actual tasks
    const skillProgress = userSkills.map(s => {
      const matchingTasks = roadmapTasksList.filter(
        t => t.skill_name.toLowerCase() === s.name.toLowerCase()
      );
      const skillTotal = matchingTasks.length;
      const skillDone = matchingTasks.filter(t => t.status === 'done').length;

      let currentLevel = s.level;
      if (skillTotal > 0) {
        currentLevel = Math.round((skillDone / skillTotal) * 100);
      }

      return {
        ...s,
        level: currentLevel,
        task_total: skillTotal,
        task_completed: skillDone,
        task_progress: skillTotal > 0 ? Math.round((skillDone / skillTotal) * 100) : currentLevel,
        gain: skillTotal > 0 ? skillDone * 15 : Math.min(s.level, Math.max(0, Math.floor(s.level * 0.15))),
      };
    });

    // Weekly study activity (from tasks and roadmap tasks completed this week)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const weeklyTasks = db.prepare(`
      SELECT completed_at FROM tasks
      WHERE user_id = ? AND completed = 1 AND completed_at IS NOT NULL
      AND completed_at >= ?
    `).all(req.userId, startOfWeek.toISOString());

    let weeklyRoadmapTasks = [];
    if (roadmap) {
      weeklyRoadmapTasks = db.prepare(`
        SELECT completed_at FROM roadmap_tasks
        WHERE roadmap_id = ? AND status = 'done' AND completed_at IS NOT NULL
        AND completed_at >= ?
      `).all(roadmap.id, startOfWeek.toISOString());
    }

    const allWeekly = [...weeklyTasks, ...weeklyRoadmapTasks];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = dayNames.map((day, i) => {
      const count = allWeekly.filter(t => {
        const d = new Date(t.completed_at);
        return d.getDay() === i;
      }).length;
      return { day, hours: Math.round(count * 1.5 * 10) / 10 };
    });

    // Achievements based on real completed tasks
    const achievements = [
      { icon: '🔥', title: '7-Day Streak', desc: 'Studied consistently', unlocked: completedAllTasks >= 5 },
      { icon: '🚀', title: 'Quick Starter', desc: 'Added first 5 skills', unlocked: userSkills.length >= 5 },
      { icon: '💡', title: 'Curious Mind', desc: 'Explored 3 skill categories', unlocked: new Set(userSkills.map(s => s.category)).size >= 3 },
      { icon: '✅', title: 'Task Master', desc: 'Completed 10+ learning tasks', unlocked: completedAllTasks >= 10 },
      { icon: '🏅', title: 'Roadmap Explorer', desc: 'Reach 25% roadmap completion', unlocked: roadmapStats.progressPercent >= 25 },
      { icon: '🌐', title: 'Halfway Hero', desc: 'Reach 50% roadmap completion', unlocked: roadmapStats.progressPercent >= 50 },
      { icon: '📊', title: 'Skill Champion', desc: 'Reach 75% roadmap completion', unlocked: roadmapStats.progressPercent >= 75 },
      { icon: '👑', title: 'SkillMap Legend', desc: 'Achieve 100% completion', unlocked: overallProgress >= 100 && totalAllTasks > 0 },
    ];

    res.json({
      overallProgress,
      totalTasks: totalAllTasks,
      completedTasks: completedAllTasks,
      remainingTasks: remainingAllTasks,
      skills: skillProgress,
      tasks: {
        total: totalUserTasks,
        completed: completedUserTasks,
        pending: pendingUserTasks,
        totalTasks: totalAllTasks,
        completedTasks: completedAllTasks,
        remainingTasks: remainingAllTasks,
      },
      roadmap: roadmap ? { ...roadmap, ...roadmapStats } : null,
      weeklyData,
      achievements,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProgress };
