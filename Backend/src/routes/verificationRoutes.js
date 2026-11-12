const express = require('express');
const router = express.Router();
const verificationController = require('../controllers/verificationController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, verificationController.getVerifications);

module.exports = router;
