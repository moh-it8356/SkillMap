const express = require('express');
const { param } = require('express-validator');
const { getJobRoles, getSkillGapAnalysis } = require('../controllers/jobRoleController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// GET /api/jobroles - List all job roles (accessible publicly or authenticated)
router.get('/', getJobRoles);

// GET /api/jobroles/:id/analysis - Skill gap analysis for authenticated user
router.get(
  '/:id/analysis',
  authenticate,
  [
    param('id').isInt().withMessage('Invalid job role ID.'),
    validate,
  ],
  getSkillGapAnalysis
);

module.exports = router;
