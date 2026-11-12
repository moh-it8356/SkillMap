const { getDb } = require('../database/connection');

// GET /api/dashboard
function getDashboard(req, res, next) {
  try {
    const db = getDb();

    // User info
    const user = db.prepare('SELECT id, name, email, college, year, branch FROM users WHERE id = ?').get(req.userId);

    // Skills count
    const userSkills = db.prepare('SELECT COUNT(*) as count FROM user_skills WHERE user_id = ?').get(req.userId);

    // Active roadmap tasks
    const roadmap = db.prepare(`
      SELECT lr.*, jr.title AS role_title
      FROM learning_roadmaps lr
      JOIN job_roles jr ON jr.id = lr.job_role_id
      WHERE lr.user_id = ? AND lr.status = 'active'
      ORDER BY lr.created_at DESC LIMIT 1
    `).get(req.userId);

    let rmTotal = 0;
    let rmCompleted = 0;
    if (roadmap) {
      const rmTasks = db.prepare('SELECT status FROM roadmap_tasks WHERE roadmap_id = ?').all(roadmap.id);
      rmTotal = rmTasks.length;
      rmCompleted = rmTasks.filter(t => t.status === 'done').length;
    }

    // User to-do tasks
    const totalUserTasks = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?').get(req.userId).count;
    const completedUserTasks = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND completed = 1').get(req.userId).count;
    const todayTasks = db.prepare("SELECT * FROM tasks WHERE user_id = ? AND due = 'today' ORDER BY completed ASC, created_at DESC").all(req.userId);

    // Formula: Progress Percentage = (Number of Completed Tasks / Total Number of Tasks) * 100
    const totalAllTasks = totalUserTasks + rmTotal;
    const completedAllTasks = completedUserTasks + rmCompleted;
    const remainingAllTasks = totalAllTasks - completedAllTasks;
    const overallProgress = totalAllTasks > 0 ? Math.round((completedAllTasks / totalAllTasks) * 100) : 0;

    // Top 6 skills for dashboard
    const topSkills = db.prepare(`
      SELECT us.level, s.name, s.icon, s.category
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ?
      ORDER BY us.level DESC
      LIMIT 6
    `).all(req.userId);

    // Recent activity (last 5 completed tasks from both tasks and roadmap_tasks)
    const recentTasks = db.prepare(`
      SELECT name, completed_at, 'task' as type FROM tasks
      WHERE user_id = ? AND completed = 1 AND completed_at IS NOT NULL
      ORDER BY completed_at DESC LIMIT 5
    `).all(req.userId);

    let recentRoadmapTasks = [];
    if (roadmap) {
      recentRoadmapTasks = db.prepare(`
        SELECT title as name, completed_at, 'roadmap' as type FROM roadmap_tasks
        WHERE roadmap_id = ? AND status = 'done' AND completed_at IS NOT NULL
        ORDER BY completed_at DESC LIMIT 5
      `).all(roadmap.id);
    }

    const recentActivity = [...recentTasks, ...recentRoadmapTasks]
      .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
      .slice(0, 5);

    // Calculate streak
    const streak = calculateStreak(db, req.userId, roadmap ? roadmap.id : null);

    res.json({
      user,
      stats: {
        skillsTracked: userSkills.count,
        tasksCompleted: completedAllTasks,
        totalTasks: totalAllTasks,
        remainingTasks: remainingAllTasks,
        overallProgress: overallProgress,
        dayStreak: streak,
        userTasks: {
          total: totalUserTasks,
          completed: completedUserTasks,
          pending: totalUserTasks - completedUserTasks,
        },
        roadmapTasks: {
          total: rmTotal,
          completed: rmCompleted,
          pending: rmTotal - rmCompleted,
          progressPercent: rmTotal > 0 ? Math.round((rmCompleted / rmTotal) * 100) : 0,
        },
      },
      topSkills,
      todayTasks,
      recentActivity,
      roadmap: roadmap ? {
        ...roadmap,
        totalTasks: rmTotal,
        completedTasks: rmCompleted,
        progress_percent: rmTotal > 0 ? Math.round((rmCompleted / rmTotal) * 100) : 0,
      } : null,
    });
  } catch (err) {
    next(err);
  }
}

function calculateStreak(db, userId, roadmapId) {
  const datesSet = new Set();

  const userTaskDates = db.prepare(`
    SELECT DISTINCT date(completed_at) as d
    FROM tasks
    WHERE user_id = ? AND completed = 1 AND completed_at IS NOT NULL
    ORDER BY d DESC LIMIT 30
  `).all(userId);
  userTaskDates.forEach(r => datesSet.add(r.d));

  if (roadmapId) {
    const rmDates = db.prepare(`
      SELECT DISTINCT date(completed_at) as d
      FROM roadmap_tasks
      WHERE roadmap_id = ? AND status = 'done' AND completed_at IS NOT NULL
      ORDER BY d DESC LIMIT 30
    `).all(roadmapId);
    rmDates.forEach(r => datesSet.add(r.d));
  }

  if (datesSet.size === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];

    if (datesSet.has(dateStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

module.exports = { getDashboard };
