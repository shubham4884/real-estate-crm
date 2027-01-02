// Exercise the four configured development accounts through the real Express routes.
// Only normal login and logout writes are made. This script never seeds or cleans data.
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const config = require('../src/config');
const validateConfig = require('../src/config/validation');

const roles = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'sales_manager',
  EXECUTIVE: 'sales_executive',
};

async function verify() {
  validateConfig();
  if (process.env.NODE_ENV !== 'development' ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/crm_demo$/.test(config.mongodb.uri)) {
    throw new Error('Expected the local development demo database');
  }

  const accounts = Object.entries(roles).map(([key, role]) => ({
    role,
    email: process.env[`SEED_${key}_EMAIL`]?.trim().toLowerCase(),
    password: process.env[`SEED_${key}_PASSWORD`],
  }));
  assert.ok(accounts.every(a => a.email && a.password));
  assert.equal(new Set(accounts.map(a => a.email)).size, accounts.length);

  await mongoose.connect(config.mongodb.uri, {
    directConnection: true, autoCreate: false, autoIndex: false, serverSelectionTimeoutMS: 5000,
  });
  const api = request(require('../src/app'));
  const auth = config.apiPrefix + '/auth';
  for (const { role, email, password } of accounts) {
    console.log('Verifying', role);
    const login = await api.post(auth + '/login').send({ email, password }).expect(200);
    const { user, accessToken } = login.body.data;
    const cookie = login.headers['set-cookie'][0].split(';')[0];
    const authorized = req => req.auth(accessToken, { type: 'bearer' });
    try {
      assert.ok(user.role === role && user.email === email);
      const me = await authorized(api.get(auth + '/me')).expect(200);
      assert.ok(me.body.data.role === role && me.body.data.id === user.id);
    } finally {
      const logout = await authorized(api.post(auth + '/logout')).set('Cookie', cookie).expect(200);
      assert.ok(logout.headers['set-cookie'].some(value => value.startsWith('refresh_token=;')));
    }
    await authorized(api.get(auth + '/me')).expect(401);
    await api.post(auth + '/refresh').set('Cookie', cookie).expect(401);
    console.log(role, 'passed login, profile, logout and revocation checks');
  }
}

verify().finally(() => mongoose.disconnect()).catch(error => {
  // Never print request details, response bodies or credentials on failure.
  console.error('Development login check failed', error.name);
  process.exitCode = 1;
});
