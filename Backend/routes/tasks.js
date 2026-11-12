const express = require('express');
const { body, param } = require('express-validator');
const {
  getTasks,
  addTask,
  updateTask,
  toggleTask,
  deleteTask,
} = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

// GET /api/tasks
router.get('/', getTasks);

// POST /api/tasks
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Task name is required.'),
    validate,
  ],
  addTask
);

// PUT /api/tasks/:id
router.put(
  '/:id',
  [
    param('id').isInt().withMessage('Invalid task ID.'),
    body('name').trim().notEmpty().withMessage('Task name is required.'),
    validate,
  ],
  updateTask
);

// PATCH /api/tasks/:id/toggle
router.patch(
  '/:id/toggle',
  [
    param('id').isInt().withMessage('Invalid task ID.'),
    validate,
  ],
  toggleTask
);

// DELETE /api/tasks/:id
router.delete(
  '/:id',
  [
    param('id').isInt().withMessage('Invalid task ID.'),
    validate,
  ],
  deleteTask
);

module.exports = router;
