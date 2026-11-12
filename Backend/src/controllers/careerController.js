const careerService = require('../services/careerService');
const apiResponse = require('../utils/apiResponse');

function listJobRoles(req, res, next) {
  try {
    const roles = careerService.listJobRoles();
    return apiResponse.success(res, roles);
  } catch (err) {
    next(err);
  }
}

function getJobRole(req, res, next) {
  try {
    const role = careerService.getJobRoleById(req.params.id);
    return apiResponse.success(res, role);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listJobRoles,
  getJobRole,
};
