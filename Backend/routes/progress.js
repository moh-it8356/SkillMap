const express = require('express');
const { getProgress } = require('../controllers/progressController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/progress - Aggregated user progress, achievements, weekly activity
router.get('/', authenticate, getProgress);

module.exports = router;
