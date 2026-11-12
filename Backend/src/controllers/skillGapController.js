const skillGapService = require('../services/skillGapService');
const apiResponse = require('../utils/apiResponse');

function getSkillGap(req, res, next) {
  try {
    const roleId = req.params.jobRoleId || req.params.id;
    const analysis = skillGapService.calculateSkillGap(req.userId, roleId);
    return res.status(200).json({
      success: true,
      data: analysis,
      ...analysis,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSkillGap,
};
