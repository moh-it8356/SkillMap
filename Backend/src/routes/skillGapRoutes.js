const express = require('express');
const router = express.Router();
const skillGapController = require('../controllers/skillGapController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/:jobRoleId', authenticate, skillGapController.getSkillGap);

module.exports = router;
