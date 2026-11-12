const express = require('express');
const { body } = require('express-validator');
const { analyzeJobDescription } = require('../controllers/jdAnalysisController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// POST /api/jd-analysis - Analyze job description against catalog and user skills
router.post(
  '/',
  authenticate,
  [
    body('job_description')
      .trim()
      .isLength({ min: 20 })
      .withMessage('Job description must be at least 20 characters long.'),
    validate,
  ],
  analyzeJobDescription
);

module.exports = router;
