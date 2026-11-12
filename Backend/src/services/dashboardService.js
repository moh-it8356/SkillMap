const db = require('../config/db');

function calculateDayStreak(userId) {
  const dates = db.query(`
    SELECT DISTINCT DATE(completed_at) as cdate
    FROM tasks
    WHERE user_id = ? AND completed = 1 AND completed_at IS NOT NULL
    UNION
    SELECT DISTINCT DATE(rt.completed_at) as cdate
    FROM roadmap_tasks rt
    JOIN learning_roadmaps lr ON lr.id = rt.roadmap_id
    WHERE lr.user_id = ? AND rt.status = 'done' AND rt.completed_at IS NOT NULL
    ORDER BY cdate DESC
  `, [userId, userId]).map(r => r.cdate).filter(Boolean);

  if (dates.length === 0) return 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // If most recent is neither today nor yesterday, streak is broken
  if (dates[0] !== todayStr && dates[0] !== yesterdayStr) {
    return 0;
  }

  let streak = 1;
  for (let i = 0; i < dates.length - 1; i++) {
    const current = new Date(dates[i]);
    const prev = new Date(dates[i + 1]);
    const diffDays = Math.round((current - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function getDashboardData(userId) {
  const user = db.get('SELECT id, name, email, college, year, branch FROM users WHERE id = ?', [userId]);

  // Skills Count
  const userSkillsCount = db.get('SELECT COUNT(*) as count FROM user_skills WHERE user_id = ?', [userId]).count;

  // Active Roadmap
  const roadmap = db.get(`
    SELECT lr.*, jr.title AS role_title
    FROM learning_roadmaps lr
    JOIN job_roles jr ON jr.id = lr.job_role_id
    WHERE lr.user_id = ? AND lr.status = 'active'
    ORDER BY lr.created_at DESC LIMIT 1
  `, [userId]);

  let rmTotal = 0;
  let rmCompleted = 0;
  if (roadmap) {
    const rmTasks = db.query('SELECT status FROM roadmap_tasks WHERE roadmap_id = ?', [roadmap.id]);
    rmTotal = rmTasks.length;
    rmCompleted = rmTasks.filter(t => t.status === 'done').length;
  }

  // User tasks
  const totalUserTasks = db.get('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?', [userId]).count;
  const completedUserTasks = db.get('SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND completed = 1', [userId]).count;
  const todayTasks = db.query("SELECT * FROM tasks WHERE user_id = ? AND due = 'today' ORDER BY completed ASC, created_at DESC", [userId]);

  // Real-time Progress Formula: (Completed Tasks / Total Tasks) * 100
  const totalAllTasks = totalUserTasks + rmTotal;
  const completedAllTasks = completedUserTasks + rmCompleted;
  const remainingAllTasks = Math.max(0, totalAllTasks - completedAllTasks);
  const overallProgress = totalAllTasks > 0 ? Math.round((completedAllTasks / totalAllTasks) * 100) : 0;

  // Top 6 skills
  const topSkills = db.query(`
    SELECT us.level, s.name, s.icon, s.category
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
    ORDER BY us.level DESC
    LIMIT 6
  `, [userId]);

  // Recent activity (latest completed tasks)
  const recentTasks = db.query(`
    SELECT name, completed_at, 'task' as type FROM tasks
    WHERE user_id = ? AND completed = 1 AND completed_at IS NOT NULL
    ORDER BY completed_at DESC LIMIT 5
  `, [userId]);

  let recentRoadmapTasks = [];
  if (roadmap) {
    recentRoadmapTasks = db.query(`
      SELECT title as name, completed_at, 'roadmap' as type FROM roadmap_tasks
      WHERE roadmap_id = ? AND status = 'done' AND completed_at IS NOT NULL
      ORDER BY completed_at DESC LIMIT 5
    `, [roadmap.id]);
  }

  const recentActivity = [...recentTasks, ...recentRoadmapTasks]
    .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
    .slice(0, 5);

  const dayStreak = calculateDayStreak(userId);

  return {
    user,
    stats: {
      skillsTracked: userSkillsCount,
      tasksCompleted: completedAllTasks,
      totalTasks: totalAllTasks,
      remainingTasks: remainingAllTasks,
      overallProgress,
      dayStreak,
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
  };
}

module.exports = {
  getDashboardData,
  calculateDayStreak,
};
