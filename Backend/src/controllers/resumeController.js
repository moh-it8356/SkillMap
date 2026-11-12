const resumeAnalysisService = require('../services/resumeAnalysisService');
const apiResponse = require('../utils/apiResponse');

function getResumes(req, res, next) {
  try {
    const list = resumeAnalysisService.getResumes(req.userId);
    return apiResponse.success(res, list);
  } catch (err) {
    next(err);
  }
}

function uploadResume(req, res, next) {
  try {
    const file = req.file;
    if (!file) {
      return apiResponse.badRequest(res, 'No resume file uploaded');
    }

    const sampleText = req.body.text || `${file.originalname} - Software Engineer\nSkills: React, Node.js, Express, JavaScript, SQL, Git, REST APIs`;
    const result = resumeAnalysisService.saveResumeAnalysis(req.userId, {
      filename: file.filename || file.originalname,
      original_name: file.originalname,
      file_path: file.path || `uploads/${file.originalname}`,
      file_size: file.size || 1024,
      mime_type: file.mimetype || 'application/pdf',
      extracted_text: sampleText,
    });

    return apiResponse.created(res, result, 'Resume uploaded and analyzed');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getResumes,
  uploadResume,
};
