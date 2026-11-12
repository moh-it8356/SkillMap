const express = require('express');
const { upload, uploadResume, getResumes } = require('../controllers/resumeController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

// POST /api/resume/upload - Upload and parse PDF/DOCX resume
router.post('/upload', upload.single('resume'), uploadResume);

// GET /api/resume/list - List previous resume analyses
router.get('/list', getResumes);

module.exports = router;
