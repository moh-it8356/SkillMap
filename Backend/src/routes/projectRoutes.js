const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/recommendations', authenticate, projectController.getProjects);

module.exports = router;
