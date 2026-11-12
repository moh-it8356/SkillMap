const express = require('express');
const router = express.Router();
const skillDecayController = require('../controllers/skillDecayController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, skillDecayController.getSkillDecay);

module.exports = router;
