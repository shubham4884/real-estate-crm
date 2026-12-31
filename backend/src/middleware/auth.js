const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models/user.model');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const logger = require('../utils/logger');

/**
 * Authentication middleware: verifies JWT access token and attaches user to req.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  let token = null;

  // Prefer Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  }

  if (!token) {
    return ApiResponse.unauthorized(res, 'Access token is required');
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);

    const user = await User.findById(decoded.userId).populate({
      path: 'role',
      populate: { path: 'permissions' },
    });
    if (!user) {
      return ApiResponse.unauthorized(res, 'User not found');
    }

    if (!user.isActive) {
      return ApiResponse.unauthorized(res, 'Account is deactivated');
    }

    // Check token was issued after password change / session invalidation
    if (user.passwordChangedAt && decoded.iat < user.passwordChangedAt.getTime() / 1000) {
      return ApiResponse.unauthorized(res, 'Token issued before password change. Please login again.');
    }

    const role = user.role;
    if (!role || !role.isActive) {
      return ApiResponse.unauthorized(res, 'User role is unavailable');
    }
    const permissions = role.permissions
      ? role.permissions.map(p => `${p.module}:${p.action}`)
      : [];

    req.user = {
      userId: user._id.toString(),
      email: user.email,
      role: role.name,
      permissions,
      teamId: user.teamId ? user.teamId.toString() : undefined,
      isActive: user.isActive,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Token expired');
    }
    if (err.name === 'JsonWebTokenError') {
      return ApiResponse.unauthorized(res, 'Invalid token');
    }
    logger.error(`Auth middleware error: ${err.message}`);
    return ApiResponse.internalServerError(res, 'Authentication failed');
  }
});

/**
 * Optional authentication: attaches user if token present, otherwise continues without auth.
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findById(decoded.userId).populate({
      path: 'role',
      populate: { path: 'permissions' },
    });
    if (user && user.isActive) {
      req.user = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role ? user.role.name : undefined,
        permissions: user.role.permissions ? user.role.permissions.map(p => `${p.module}:${p.action}`) : [],
        teamId: user.teamId ? user.teamId.toString() : undefined,
        isActive: user.isActive,
      };
    }
  } catch {
    // Token invalid - continue without auth
  }
  next();
});

module.exports = { authenticate, optionalAuth };
