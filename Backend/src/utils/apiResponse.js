/**
 * Standardized API Response Envelopes
 */

function success(res, data = null, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
}

function created(res, data = null, message = 'Resource created successfully') {
  return success(res, data, message, 201);
}

function error(res, message = 'An error occurred', statusCode = 500, details = null) {
  const response = {
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
  };
  if (details) response.details = details;
  return res.status(statusCode).json(response);
}

function badRequest(res, message = 'Invalid request parameters', details = null) {
  return error(res, message, 400, details);
}

function unauthorized(res, message = 'Authentication required') {
  return error(res, message, 401);
}

function forbidden(res, message = 'Access denied') {
  return error(res, message, 403);
}

function notFound(res, message = 'Resource not found') {
  return error(res, message, 404);
}

module.exports = {
  success,
  created,
  error,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
};
