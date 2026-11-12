const taskService = require('../services/taskService');
const apiResponse = require('../utils/apiResponse');

function getTasks(req, res, next) {
  try {
    const { filter } = req.query;
    const result = taskService.getUserTasks(req.userId, filter);
    return apiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

function createTask(req, res, next) {
  try {
    const result = taskService.createTask(req.userId, req.body);
    return apiResponse.created(res, result, 'Task created successfully');
  } catch (err) {
    next(err);
  }
}

function updateTask(req, res, next) {
  try {
    const result = taskService.updateTask(req.userId, req.params.id, req.body);
    return apiResponse.success(res, result, 'Task updated successfully');
  } catch (err) {
    next(err);
  }
}

function deleteTask(req, res, next) {
  try {
    const result = taskService.deleteTask(req.userId, req.params.id);
    return apiResponse.success(res, result, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
}

function toggleTask(req, res, next) {
  try {
    const result = taskService.toggleTask(req.userId, req.params.id);
    return apiResponse.success(res, result, 'Task status updated');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
};
