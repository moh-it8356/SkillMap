const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/matched', authenticate, jobController.getMatchedJobs);
router.post('/analyze-jd', authenticate, jobController.analyzeJobDescription);
router.post('/', authenticate, jobController.analyzeJobDescription);

module.exports = router;
