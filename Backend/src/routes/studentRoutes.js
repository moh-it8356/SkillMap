const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/profile', authenticate, studentController.getStudent);
router.get('/', authenticate, studentController.listStudents);

module.exports = router;
