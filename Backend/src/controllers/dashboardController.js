const dashboardService = require('../services/dashboardService');
const apiResponse = require('../utils/apiResponse');

function getDashboard(req, res, next) {
  try {
    const data = dashboardService.getDashboardData(req.userId);
    // Return both enveloped format and backward-compatible direct shape
    return res.json({
      success: true,
      data,
      ...data,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
};
