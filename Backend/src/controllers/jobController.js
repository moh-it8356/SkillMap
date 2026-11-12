const jobMatchingService = require('../services/jobMatchingService');
const jobAnalysisService = require('../services/jobAnalysisService');
const apiResponse = require('../utils/apiResponse');

function getMatchedJobs(req, res, next) {
  try {
    const jobs = jobMatchingService.getMatchedJobs(req.userId);
    return apiResponse.success(res, jobs);
  } catch (err) {
    next(err);
  }
}

function analyzeJobDescription(req, res, next) {
  try {
    const jobDescription = req.body.jobDescription || req.body.job_description || req.body.description || req.body.jd_text || req.body.jd;
    const analysis = jobAnalysisService.analyzeJobDescription(req.userId, jobDescription);
    return res.status(200).json({
      success: true,
      message: 'Job description analyzed',
      data: analysis,
      ...analysis,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMatchedJobs,
  analyzeJobDescription,
};
