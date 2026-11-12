const express = require('express');
const router = express.Router();
const careerController = require('../controllers/careerController');
const skillGapController = require('../controllers/skillGapController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/roles', careerController.listJobRoles);
router.get('/roles/:id', careerController.getJobRole);
router.get('/', careerController.listJobRoles);
router.get('/:id/analysis', authenticate, skillGapController.getSkillGap);
router.get('/:id', careerController.getJobRole);

module.exports = router;
