const projectService = require('../services/projectService');
const apiResponse = require('../utils/apiResponse');

function getProjects(req, res, next) {
  try {
    const projects = projectService.getRecommendedProjects(req.userId);
    return apiResponse.success(res, projects);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProjects,
};
