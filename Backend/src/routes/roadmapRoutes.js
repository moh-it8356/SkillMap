const express = require('express');
const router = express.Router();
const roadmapController = require('../controllers/roadmapController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, roadmapController.getRoadmap);
router.post('/generate', authenticate, roadmapController.generateRoadmap);
router.patch('/tasks/:id/toggle', authenticate, roadmapController.updateRoadmapTask);
router.patch('/tasks/:id', authenticate, roadmapController.updateRoadmapTask);

module.exports = router;
