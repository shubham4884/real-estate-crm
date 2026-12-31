const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const mongoose = require('mongoose');
const config = require('../config');
const { User } = require('../models/user.model');
const { Session } = require('../models/session.model');
const { Permission } = require('../models/permission.model');
const { hashPassword, comparePassword } = require('../utils/password');
const logger = require('../utils/logger');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Generate access token JWT payload.
 */
function generateAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: user.roleName || 'sales_executive',
      permissions: user.permissions || [],
      teamId: user.teamId ? user.teamId.toString() : undefined,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

/**
 * Generate refresh token (random string) and its SHA-256 hash.
 */
function generateRefreshToken() {
  const token = crypto.randomBytes(40).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return { token, tokenHash };
}

/**
 * Calculate refresh token expiry date.
 */
function getRefreshTokenExpiry() {
  const now = new Date();
  const [num, unit] = config.jwt.refreshExpiresIn.match(/^(\d+)([mhd])$/).slice(1, 3);
  const multiplier = { m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[unit];
  return new Date(now.getTime() + parseInt(num, 10) * multiplier);
}

/**
 * Create session record in DB for refresh token.
 */
async function createSession(userId, tokenHash, ipAddress, userAgent) {
  const expiresAt = getRefreshTokenExpiry();
  return Session.create({
    userId,
    tokenHash,
    expiresAt,
    ipAddress,
    userAgent,
  });
}

/**
 * POST /api/v1/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).populate('role');
  if (!user) {
    return ApiResponse.unauthorized(res, 'Invalid credentials');
  }

  if (!user.isActive) {
    return ApiResponse.unauthorized(res, 'Account is deactivated. Please contact administrator.');
  }

  if (!user.role || !user.role.isActive) {
    return ApiResponse.unauthorized(res, 'User role is unavailable');
  }

  const isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    return ApiResponse.unauthorized(res, 'Invalid credentials');
  }

  // Resolve role name and permissions
  const role = user.role;
  if (!role) {
    return ApiResponse.unauthorized(res, 'User role is unavailable');
  }
  const permissions = await Permission.find({ _id: { $in: role.permissions } });

  const userContext = {
    _id: user._id,
    email: user.email,
    roleName: role.name,
    permissions: permissions.map(p => `${p.module}:${p.action}`),
    teamId: user.teamId,
  };

  const accessToken = generateAccessToken(userContext);

  // Revoke existing sessions for this device/IP (single-session per device)
  const { token, tokenHash } = generateRefreshToken();
  await Session.deleteMany({ userId: user._id, ipAddress: req.ip });

  await createSession(user._id, tokenHash, req.ip, req.get('User-Agent'));

  user.lastLogin = new Date();
  await user.save();

  // Set refresh token in secure HttpOnly cookie
  res.cookie('refresh_token', token, {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: 'strict',
    maxAge: config.jwt.refreshExpiresIn.includes('d')
      ? parseInt(config.jwt.refreshExpiresIn, 10) * 24 * 60 * 60 * 1000
      : 7 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth/refresh',
  });

  logger.info(`User logged in: ${user.email}`, { userId: user._id, ip: req.ip });

  return ApiResponse.success(res, {
    accessToken,
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: role.name,
      permissions: userContext.permissions,
      teamId: user.teamId,
      isActive: user.isActive,
    },
  }, 'Login successful');
});

/**
 * POST /api/v1/auth/refresh
 */
const refreshToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies['refresh_token'];
  if (!refreshToken) {
    return ApiResponse.unauthorized(res, 'Refresh token not provided');
  }

  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  const session = await Session.findOne({ tokenHash }).populate({
    path: 'userId',
    populate: { path: 'role', populate: { path: 'permissions' } },
  });

  if (!session || session.revoked || session.expiresAt < new Date()) {
    // Revoke all sessions for this user as a security measure
    if (session) {
      await Session.updateMany({ userId: session.userId }, { revoked: true });
    }
    res.clearCookie('refresh_token', { path: '/api/v1/auth/refresh', httpOnly: true, secure: config.env === 'production', sameSite: 'strict' });
    return ApiResponse.unauthorized(res, 'Invalid or expired refresh token');
  }

  const user = session.userId;
  if (!user.isActive) {
    return ApiResponse.unauthorized(res, 'Account is deactivated');
  }

  // Rotate refresh token: revoke old, create new
  session.revoked = true;
  session.replacedBy = new mongoose.Types.ObjectId();
  await session.save();

  const { token: newToken, tokenHash: newTokenHash } = generateRefreshToken();
  await createSession(user._id, newTokenHash, req.ip, req.get('User-Agent'));

  const role = user.role;
  if (!role) {
    return ApiResponse.unauthorized(res, 'User role is unavailable');
  }
  const permissions = role.permissions.map(p => `${p.module}:${p.action}`);

  const userContext = {
    _id: user._id,
    email: user.email,
    roleName: role.name,
    permissions,
    teamId: user.teamId,
  };

  const accessToken = generateAccessToken(userContext);

  res.cookie('refresh_token', newToken, {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: 'strict',
    maxAge: config.jwt.refreshExpiresIn.includes('d')
      ? parseInt(config.jwt.refreshExpiresIn, 10) * 24 * 60 * 60 * 1000
      : 7 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth/refresh',
  });

  logger.info(`Token refreshed for user: ${user.email}`, { userId: user._id });

  return ApiResponse.success(res, {
    accessToken,
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: role.name,
      permissions,
      teamId: user.teamId,
      isActive: user.isActive,
    },
  }, 'Token refreshed');
});

/**
 * POST /api/v1/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies['refresh_token'];
  if (refreshToken) {
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await Session.updateOne({ tokenHash }, { revoked: true });
  }

  res.clearCookie('refresh_token', { path: '/api/v1/auth/refresh', httpOnly: true, secure: config.env === 'production', sameSite: 'strict' });

  logger.info('User logged out', { userId: req.user ? req.user.userId : undefined });
  return ApiResponse.success(res, null, 'Logged out successfully');
});

/**
 * POST /api/v1/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Do not reveal whether email exists
    return ApiResponse.success(res, null, 'If an account exists, a reset link has been sent.');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
  const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  user.passwordResetToken = resetTokenHash;
  user.passwordResetExpires = resetExpires;
  await user.save();

  logger.info(`Password reset token queued for ${user.email}`);

  return ApiResponse.success(res, null, 'If an account exists, a reset link has been sent.');
});

/**
 * POST /api/v1/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    return ApiResponse.badRequest(res, 'Invalid or expired reset token');
  }

  user.passwordHash = await hashPassword(password);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.passwordChangedAt = new Date();
  user.refreshTokenVersion += 1; // Invalidate all existing sessions
  await Session.updateMany({ userId: user._id }, { revoked: true });
  await user.save();

  logger.info(`Password reset for user: ${user.email}`, { userId: user._id });

  return ApiResponse.success(res, null, 'Password reset successfully');
});

/**
 * POST /api/v1/auth/change-password
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.userId;

  const user = await User.findById(userId);
  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }

  const isMatch = await comparePassword(currentPassword, user.passwordHash);
  if (!isMatch) {
    return ApiResponse.unauthorized(res, 'Current password is incorrect');
  }

  user.passwordHash = await hashPassword(newPassword);
  user.passwordChangedAt = new Date();
  user.refreshTokenVersion += 1;
  await Session.updateMany({ userId: user._id }, { revoked: true });
  await user.save();

  // Clear refresh cookie
  res.clearCookie('refresh_token', { path: '/api/v1/auth/refresh', httpOnly: true, secure: config.env === 'production', sameSite: 'strict' });

  logger.info(`Password changed for user: ${user.email}`, { userId: user._id });

  return ApiResponse.success(res, null, 'Password changed successfully. Please login again.');
});

/**
 * GET /api/v1/auth/me
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId).populate('role');
  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }

  const role = user.role;
  const permissions = await Permission.find({ _id: { $in: role.permissions } });

  return ApiResponse.success(res, {
    id: user._id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: role.name,
    permissions: permissions.map(p => `${p.module}:${p.action}`),
    teamId: user.teamId,
    isActive: user.isActive,
    lastLogin: user.lastLogin,
  }, 'Profile retrieved');
});

/**
 * PUT /api/v1/auth/profile
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone } = req.body;
  const user = await User.findById(req.user.userId);
  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }

  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (phone) user.phone = phone;

  await user.save();

  return ApiResponse.success(res, {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
  }, 'Profile updated');
});

module.exports = {
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
};
