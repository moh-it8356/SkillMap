const express = require('express');
const router = express.Router();
const simulatorController = require('../controllers/simulatorController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, simulatorController.simulate);

module.exports = router;
