const express = require('express');
const { body, param } = require('express-validator');
const {
  getRoadmap,
  generateRoadmap,
  updateRoadmapTask,
} = require('../controllers/roadmapController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

// GET /api/roadmap - Get user's active roadmap
router.get('/', getRoadmap);

// POST /api/roadmap/generate - Generate roadmap based on job role and current skill gaps
router.post(
  '/generate',
  [
    body('job_role_id').isInt().withMessage('Valid job_role_id is required.'),
    validate,
  ],
  generateRoadmap
);

// PATCH /api/roadmap/tasks/:id - Update or toggle roadmap task status
router.patch(
  '/tasks/:id',
  [
    param('id').isInt().withMessage('Invalid task ID.'),
    body('status')
      .optional()
      .isIn(['pending', 'in_progress', 'done'])
      .withMessage('Status must be pending, in_progress, or done.'),
    validate,
  ],
  updateRoadmapTask
);

// PATCH /api/roadmap/tasks/:id/toggle - Toggle roadmap task completion
router.patch(
  '/tasks/:id/toggle',
  [
    param('id').isInt().withMessage('Invalid task ID.'),
    validate,
  ],
  updateRoadmapTask
);

module.exports = router;
