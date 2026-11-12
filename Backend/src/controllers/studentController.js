const studentService = require('../services/studentService');
const apiResponse = require('../utils/apiResponse');

function getStudent(req, res, next) {
  try {
    const student = studentService.getStudentDetails(req.userId);
    return apiResponse.success(res, student);
  } catch (err) {
    next(err);
  }
}

function listStudents(req, res, next) {
  try {
    const { limit, offset, search } = req.query;
    const result = studentService.listStudents({
      limit: parseInt(limit || '20', 10),
      offset: parseInt(offset || '0', 10),
      search: search || '',
    });
    return apiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStudent,
  listStudents,
};
