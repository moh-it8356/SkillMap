const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { validateTask } = require('../validators');

router.get('/', authenticate, taskController.getTasks);
router.post('/', authenticate, validate(validateTask), taskController.createTask);
router.put('/:id', authenticate, taskController.updateTask);
router.delete('/:id', authenticate, taskController.deleteTask);
router.patch('/:id/toggle', authenticate, taskController.toggleTask);

module.exports = router;
