const apiResponse = require('../utils/apiResponse');

function errorHandler(err, req, res, next) {
  console.error(`💥 Unhandled Error [${req.method} ${req.url}]:`, err.message);
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    console.error(err.stack);
  }

  // Handle SQLite / DB errors
  if (err.code === 'SQLITE_CONSTRAINT' || err.code === '23505') {
    return apiResponse.badRequest(res, 'Database constraint violation (duplicate key or foreign key conflict)');
  }

  // Handle Multer upload errors
  if (err.name === 'MulterError') {
    return apiResponse.badRequest(res, `File upload error: ${err.message}`);
  }

  // Handle Validation errors
  if (err.name === 'ValidationError') {
    return apiResponse.badRequest(res, err.message, err.errors);
  }

  const statusCode = err.statusCode || 500;
  return apiResponse.error(res, err.message || 'Internal Server Error', statusCode);
}

function notFoundHandler(req, res) {
  if (req.path.startsWith('/api')) {
    return apiResponse.notFound(res, `API endpoint not found: ${req.method} ${req.originalUrl}`);
  }
  return res.status(404).send('Page not found');
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
