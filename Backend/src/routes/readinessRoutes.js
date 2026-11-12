const express = require('express');
const router = express.Router();
const readinessController = require('../controllers/readinessController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, readinessController.getReadiness);

module.exports = router;
