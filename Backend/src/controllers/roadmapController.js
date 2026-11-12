const roadmapService = require('../services/roadmapService');
const apiResponse = require('../utils/apiResponse');

function getRoadmap(req, res, next) {
  try {
    const roadmap = roadmapService.getActiveRoadmap(req.userId);
    return apiResponse.success(res, roadmap);
  } catch (err) {
    next(err);
  }
}

function generateRoadmap(req, res, next) {
  try {
    const jobRoleId = req.body.jobRoleId || req.body.job_role_id || req.body.roleId;
    if (!jobRoleId) {
      return apiResponse.badRequest(res, 'jobRoleId is required');
    }
    const roadmap = roadmapService.generateRoadmap(req.userId, Number(jobRoleId));
    return apiResponse.created(res, roadmap, 'Roadmap generated successfully');
  } catch (err) {
    next(err);
  }
}

function updateRoadmapTask(req, res, next) {
  try {
    const { status } = req.body;
    const result = roadmapService.updateRoadmapTaskStatus(req.userId, req.params.id, status);
    return res.status(200).json({
      success: true,
      message: 'Roadmap task updated',
      data: result,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getRoadmap,
  generateRoadmap,
  updateRoadmapTask,
};
