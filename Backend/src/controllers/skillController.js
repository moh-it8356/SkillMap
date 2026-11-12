const skillService = require('../services/skillService');
const apiResponse = require('../utils/apiResponse');

function getCatalog(req, res, next) {
  try {
    const catalog = skillService.getCatalog();
    return apiResponse.success(res, catalog);
  } catch (err) {
    next(err);
  }
}

function getUserSkills(req, res, next) {
  try {
    const skills = skillService.getUserSkills(req.userId);
    return apiResponse.success(res, skills);
  } catch (err) {
    next(err);
  }
}

function addOrUpdateSkill(req, res, next) {
  try {
    const result = skillService.addOrUpdateSkill(req.userId, req.body);
    return apiResponse.success(res, result, 'Skill saved successfully');
  } catch (err) {
    next(err);
  }
}

function deleteSkill(req, res, next) {
  try {
    const result = skillService.deleteSkill(req.userId, req.params.id);
    return apiResponse.success(res, result, 'Skill deleted successfully');
  } catch (err) {
    next(err);
  }
}

function getSkillChecklist(req, res, next) {
  try {
    const checklist = skillService.getSkillChecklist(req.userId, req.params.skillId);
    return apiResponse.success(res, checklist);
  } catch (err) {
    next(err);
  }
}

function updateSkillChecklist(req, res, next) {
  try {
    const { completedItemIds } = req.body;
    const result = skillService.updateSkillChecklist(req.userId, req.params.skillId, completedItemIds);
    return apiResponse.success(res, result, 'Skill checklist assessment saved');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCatalog,
  getUserSkills,
  addOrUpdateSkill,
  deleteSkill,
  getSkillChecklist,
  updateSkillChecklist,
};
