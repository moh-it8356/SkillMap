const skillDecayService = require('../services/skillDecayService');
const apiResponse = require('../utils/apiResponse');

function getSkillDecay(req, res, next) {
  try {
    const decay = skillDecayService.getSkillDecayAnalysis(req.userId);
    return apiResponse.success(res, decay);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSkillDecay,
};
