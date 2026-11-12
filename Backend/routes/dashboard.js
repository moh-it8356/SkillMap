const express = require('express');
const { getDashboard } = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard - Dashboard summary statistics, streak, top skills, today tasks
router.get('/', authenticate, getDashboard);

module.exports = router;
