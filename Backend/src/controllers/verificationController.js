const verificationService = require('../services/verificationService');
const apiResponse = require('../utils/apiResponse');

function getVerifications(req, res, next) {
  try {
    const list = verificationService.getVerifications(req.userId);
    return apiResponse.success(res, list);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getVerifications,
};
