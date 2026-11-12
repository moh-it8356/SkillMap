const { verifyToken } = require('../utils/tokenUtils');
const apiResponse = require('../utils/apiResponse');
const db = require('../config/db');

function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return apiResponse.unauthorized(res, 'Authorization token missing or malformed');
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded || !decoded.userId) {
    return apiResponse.unauthorized(res, 'Invalid or expired session token');
  }

  // Verify user still exists in database
  const user = db.get('SELECT id, name, email, role, college, year, branch FROM users WHERE id = ?', [decoded.userId]);
  if (!user) {
    return apiResponse.unauthorized(res, 'User record no longer exists');
  }

  req.userId = user.id;
  req.user = user;
  next();
}

// RBAC middleware
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return apiResponse.unauthorized(res, 'Authentication required');
    }
    const userRole = req.user.role || 'student';
    if (!allowedRoles.includes(userRole)) {
      return apiResponse.forbidden(res, `Requires one of roles: [${allowedRoles.join(', ')}]`);
    }
    next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles,
};
