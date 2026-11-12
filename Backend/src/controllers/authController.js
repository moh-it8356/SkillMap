const authService = require('../services/authService');
const apiResponse = require('../utils/apiResponse');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: result,
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = authService.getProfile(req.userId);
    return apiResponse.success(res, { user });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const user = authService.updateProfile(req.userId, req.body);
    return apiResponse.success(res, { user }, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    await authService.changePassword(req.userId, req.body);
    return apiResponse.success(res, null, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    // Session invalidated on client
    return apiResponse.success(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout,
};
