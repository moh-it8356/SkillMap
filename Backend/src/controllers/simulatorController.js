const simulatorService = require('../services/simulatorService');
const apiResponse = require('../utils/apiResponse');

function simulate(req, res, next) {
  try {
    const { hoursPerWeek, targetRoleId } = req.query;
    const result = simulatorService.simulateCareerProgression(
      req.userId,
      hoursPerWeek ? Number(hoursPerWeek) : 15,
      targetRoleId ? Number(targetRoleId) : null
    );
    return apiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  simulate,
};
