const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const db = require('../config/db');
const apiResponse = require('../utils/apiResponse');

// Protected admin routes
router.use(authenticate);
router.use(authorizeRoles('admin'));

router.get('/users', studentController.listStudents);
router.get('/analytics', (req, res) => {
  const userCount = db.get('SELECT COUNT(*) as count FROM users').count;
  const skillCount = db.get('SELECT COUNT(*) as count FROM skills').count;
  const assessmentsCount = db.get('SELECT COUNT(*) as count FROM user_skills').count;
  const roadmapsCount = db.get('SELECT COUNT(*) as count FROM learning_roadmaps').count;
  return apiResponse.success(res, {
    totalUsers: userCount,
    totalSkills: skillCount,
    totalAssessments: assessmentsCount,
    totalRoadmaps: roadmapsCount,
  });
});

module.exports = router;
