const express = require('express');
const { body, param } = require('express-validator');
const {
  getCatalog,
  getUserSkills,
  addOrUpdateUserSkill,
  removeUserSkill,
  getSkillChecklist,
  updateSkillChecklist,
} = require('../controllers/skillController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// GET /api/skills/catalog - Get master skill list
router.get('/catalog', getCatalog);

// GET /api/skills/user - Get logged-in user's skills
router.get('/user', authenticate, getUserSkills);

// GET /api/skills/:skillId/checklist - Get checklist items and user's completion status
router.get('/:skillId/checklist', authenticate, getSkillChecklist);

// PUT /api/skills/:skillId/checklist - Save user's completed checklist items and update proficiency
router.put(
  '/:skillId/checklist',
  authenticate,
  [
    body('completedItemIds')
      .isArray()
      .withMessage('completedItemIds must be an array of item IDs.'),
    validate,
  ],
  updateSkillChecklist
);

// POST /api/skills/user - Add or update a user skill
router.post(
  '/user',
  authenticate,
  [
    body('level')
      .isInt({ min: 0, max: 100 })
      .withMessage('Level must be an integer between 0 and 100.'),
    body('skill_id').optional().isInt().withMessage('skill_id must be an integer.'),
    body('skill_name').optional().trim(),
    validate,
  ],
  addOrUpdateUserSkill
);

// DELETE /api/skills/user/:id - Remove a user skill
router.delete(
  '/user/:id',
  authenticate,
  [
    param('id').isInt().withMessage('Invalid skill id.'),
    validate,
  ],
  removeUserSkill
);

module.exports = router;
