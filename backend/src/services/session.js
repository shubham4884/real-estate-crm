const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const { User } = require('../models/user.model');
const { Session } = require('../models/session.model');
require('../models/role.model');
require('../models/permission.model');
const config = require('../config');

const cookie = {
  path: config.apiPrefix + '/auth', httpOnly: true, secure: config.isProd, sameSite: 'strict'
};
const digest = token => crypto.createHash('sha256').update(token).digest('hex');
const active = () => ({ revoked: false, expiresAt: { $gt: new Date() } });

function verify(token, refresh = false) {
  try {
    const key = refresh ? config.jwt.refreshSecret : config.jwt.secret;
    const claims = jwt.verify(token, key, { algorithms: ['HS256'] });
    if (claims.sid && claims.userId && claims.exp) return claims;
  } catch {
    // Invalid, malformed and expired credentials all fail closed.
  }
}

async function findUser(filter) {
  const user = await User.findOne({ ...filter, isActive: true }).populate({
    path: 'role', populate: { path: 'permissions' }
  });
  return user?.role?.isActive ? user : null;
}

// Cap legacy grants even when an existing database still has broader permissions.
function profile(user) {
  const { email, firstName, lastName, phone, teamId, isActive } = user;
  const role = user.role.name;
  const permissions = user.role.permissions.filter(p => {
    if (['users', 'roles'].includes(p.module)) return role === 'super_admin';
    if (['employees', 'masters'].includes(p.module)) return ['super_admin', 'admin'].includes(role);
    return true;
  }).map(p => p.module + ':' + p.action);
  return { id: user.id, createdAt: user.createdAt, updatedAt: user.updatedAt, email, firstName, lastName, phone, teamId, isActive, role, permissions };
}

async function resolve(claims) {
  if (!claims) return null;
  const session = await Session.findOne({ _id: claims.sid, userId: claims.userId, ...active() });
  if (!session) return null;
  const user = await findUser({ _id: session.userId });
  if (!user || user.refreshTokenVersion !== session.version || !user.role._id.equals(session.roleId)) {
    await Session.updateOne({ _id: session.id }, { revoked: true });
    return null;
  }
  return { session, user };
}

async function issue(res, user, existing, previous) {
  const session = existing || new Session({
    userId: user.id, version: user.refreshTokenVersion, roleId: user.role._id
  });
  const claims = { userId: user.id, sid: session.id };
  const token = jwt.sign(claims, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn, jwtid: crypto.randomUUID()
  });
  const expiresAt = new Date(jwt.decode(token).exp * 1000);
  const changes = { tokenHash: digest(token), expiresAt };
  if (existing) {
    // A signed but superseded credential, including a concurrent loser, revokes this family.
    const result = await Session.updateOne({
      _id: session.id, tokenHash: digest(previous), ...active()
    }, changes);
    if (!result.matchedCount) {
      await Session.updateOne({ _id: session.id }, { revoked: true });
      return null;
    }
  } else {
    await session.set(changes).save();
  }
  const accessToken = jwt.sign(claims, config.jwt.secret, { expiresIn: config.jwt.expiresIn, jwtid: crypto.randomUUID() });
  res.cookie('refresh_token', token, { ...cookie, maxAge: expiresAt.getTime() - Date.now() });
  return { accessToken, user: profile(user) };
}

module.exports = { verify, resolve, findUser, profile, issue, cookie };
