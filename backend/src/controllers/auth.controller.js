const { User } = require('../models/user.model');
const { Session } = require('../models/session.model');
const { hashPassword, comparePassword } = require('../utils/password');
const { bearer } = require('../middleware/auth');
const sessions = require('../services/session');
const api = require('../utils/apiResponse');
const wrap = require('../utils/asyncHandler');

exports.login = wrap(async (req, res) => {
  const user = await sessions.findUser({ email: req.body.email });
  if (!user || !await comparePassword(req.body.password, user.passwordHash)) {
    return api.unauthorized(res, 'Invalid credentials');
  }
  await User.updateOne({ _id: user.id }, { lastLogin: new Date() });
  return api.success(res, await sessions.issue(res, user));
});

exports.refreshToken = wrap(async (req, res) => {
  const token = req.cookies.refresh_token;
  const current = await sessions.resolve(sessions.verify(token, true));
  const data = current && await sessions.issue(res, current.user, current.session, token);
  if (data) return api.success(res, data);
  res.clearCookie('refresh_token', sessions.cookie);
  return api.unauthorized(res);
});

exports.logout = wrap(async (req, res) => {
  const access = bearer(req);
  const refresh = sessions.verify(req.cookies.refresh_token, true);
  if (access && refresh && access.sid !== refresh.sid) return api.forbidden(res);
  const claims = access || refresh;
  res.clearCookie('refresh_token', sessions.cookie);
  if (!claims) return api.unauthorized(res);
  await Session.updateOne({ _id: claims.sid, userId: claims.userId }, { revoked: true });
  return api.success(res, null, 'Logged out successfully');
});

exports.changePassword = wrap(async (req, res) => {
  const user = await User.findById(req.user.userId);
  if (!user || !await comparePassword(req.body.currentPassword, user.passwordHash)) {
    return api.badRequest(res, 'Current password is incorrect');
  }
  const result = await User.updateOne({ _id: user.id, passwordHash: user.passwordHash }, {
    passwordHash: await hashPassword(req.body.newPassword), passwordChangedAt: new Date(),
    $inc: { refreshTokenVersion: 1 }
  });
  if (!result.matchedCount) return api.conflict(res);
  await Session.updateMany({ userId: user.id, version: { $lte: user.refreshTokenVersion } }, { revoked: true });
  res.clearCookie('refresh_token', sessions.cookie);
  return api.success(res, null, 'Password changed. Please log in again.');
});

exports.getProfile = (req, res) => api.success(res, req.user);

exports.updateProfile = wrap(async (req, res) => {
  await User.updateOne({ _id: req.user.userId }, { $set: req.body }, { runValidators: true });
  const user = await sessions.findUser({ _id: req.user.userId });
  return user ? api.success(res, sessions.profile(user)) : api.unauthorized(res);
});
