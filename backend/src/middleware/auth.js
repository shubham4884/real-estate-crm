const sessions = require('../services/session');
const api = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const bearer = req => sessions.verify(req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1]);
const authenticate = asyncHandler(async (req, res, next) => {
  const current = await sessions.resolve(bearer(req));
  if (!current) return api.unauthorized(res);
  req.user = { ...sessions.profile(current.user), userId: current.user.id };
  next();
});
const optionalAuth = (req, res, next) => req.headers.authorization ? authenticate(req, res, next) : next();

module.exports = { authenticate, optionalAuth, bearer };
