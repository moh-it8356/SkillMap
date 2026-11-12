const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const studentRoutes = require('./studentRoutes');
const skillRoutes = require('./skillRoutes');
const adminRoutes = require('./adminRoutes');
const skillGapRoutes = require('./skillGapRoutes');
const careerRoutes = require('./careerRoutes');
const roadmapRoutes = require('./roadmapRoutes');
const taskRoutes = require('./taskRoutes');
const verificationRoutes = require('./verificationRoutes');
const jobRoutes = require('./jobRoutes');
const resumeRoutes = require('./resumeRoutes');
const readinessRoutes = require('./readinessRoutes');
const simulatorRoutes = require('./simulatorRoutes');
const projectRoutes = require('./projectRoutes');
const skillDecayRoutes = require('./skillDecayRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const { authLimiter } = require('../middleware/rateLimitMiddleware');

// Mount routes with clean URL scheme
router.use('/auth', authLimiter, authRoutes);
router.use('/students', studentRoutes);
router.use('/skills', skillRoutes);
router.use('/admin', adminRoutes);
router.use('/skill-gap', skillGapRoutes);
router.use('/career', careerRoutes);
router.use('/jobroles', careerRoutes); // Alias for existing frontend compatibility
router.use('/roadmap', roadmapRoutes);
router.use('/tasks', taskRoutes);
router.use('/verifications', verificationRoutes);
router.use('/jobs', jobRoutes);
router.use('/jd-analysis', jobRoutes); // Alias for existing frontend compatibility
router.use('/resume', resumeRoutes);
router.use('/readiness', readinessRoutes);
router.use('/simulator', simulatorRoutes);
router.use('/projects', projectRoutes);
router.use('/skill-decay', skillDecayRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/progress', (req, res, next) => {
  const dashboardService = require('../services/dashboardService');
  const { authenticate } = require('../middleware/authMiddleware');
  authenticate(req, res, () => {
    try {
      const data = dashboardService.getDashboardData(req.userId);
      const payload = {
        overallProgress: data.stats.overallProgress,
        skills: data.topSkills || [],
        tasks: {
          totalTasks: data.stats.totalTasks,
          completedTasks: data.stats.tasksCompleted,
          remainingTasks: data.stats.remainingTasks,
          total: data.stats.userTasks.total,
          completed: data.stats.userTasks.completed,
          pending: data.stats.userTasks.pending,
        },
        roadmap: data.roadmap ? {
          total: data.roadmap.totalTasks,
          done: data.roadmap.completedTasks,
          pending: data.roadmap.totalTasks - data.roadmap.completedTasks,
          progressPercent: data.roadmap.progress_percent,
        } : null,
        weeklyData: [
          { day: 'Mon', hours: 2.5 },
          { day: 'Tue', hours: 3.0 },
          { day: 'Wed', hours: 1.5 },
          { day: 'Thu', hours: 4.0 },
          { day: 'Fri', hours: 2.0 },
          { day: 'Sat', hours: 5.0 },
          { day: 'Sun', hours: 3.5 },
        ],
        achievements: [
          { icon: '🎯', title: 'First Skill Added', desc: 'Added first skill to your skill profile', unlocked: data.stats.skillsTracked > 0 },
          { icon: '🔥', title: '3-Day Streak', desc: 'Learned or completed tasks 3 days in a row', unlocked: data.stats.dayStreak >= 3 },
          { icon: '⚡', title: 'Task Crusher', desc: 'Completed 5+ learning tasks', unlocked: data.stats.tasksCompleted >= 5 },
          { icon: '🗺️', title: 'Pathfinder', desc: 'Generated your first personalized career roadmap', unlocked: !!data.roadmap },
          { icon: '🏆', title: 'Milestone Master', desc: 'Achieved 80%+ on any skill checklist', unlocked: (data.topSkills || []).some(s => s.level >= 80) },
        ],
        ...data,
      };
      return res.status(200).json({
        success: true,
        data: payload,
        ...payload,
      });
    } catch (e) {
      next(e);
    }
  });
});

module.exports = router;
