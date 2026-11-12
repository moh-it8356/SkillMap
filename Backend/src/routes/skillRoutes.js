const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { validateSkillAssessment } = require('../validators');

router.get('/catalog', skillController.getCatalog);
router.get('/user', authenticate, skillController.getUserSkills);
router.get('/', authenticate, skillController.getUserSkills);
router.post('/user', authenticate, validate(validateSkillAssessment), skillController.addOrUpdateSkill);
router.post('/', authenticate, validate(validateSkillAssessment), skillController.addOrUpdateSkill);
router.delete('/user/:id', authenticate, skillController.deleteSkill);
router.delete('/:id', authenticate, skillController.deleteSkill);

// Milestone checklist assessment
router.get('/:skillId/checklist', authenticate, skillController.getSkillChecklist);
router.put('/:skillId/checklist', authenticate, skillController.updateSkillChecklist);

module.exports = router;
