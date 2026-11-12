const readinessService = require('../services/readinessService');
const apiResponse = require('../utils/apiResponse');

function getReadiness(req, res, next) {
  try {
    const { roleId } = req.query;
    const report = readinessService.getReadinessReport(req.userId, roleId ? Number(roleId) : null);
    return apiResponse.success(res, report);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getReadiness,
};
