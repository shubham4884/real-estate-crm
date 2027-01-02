const request = require('supertest');
const app = require('../app');
const config = require('../config');
const { User } = require('../models/user.model');
const { Role } = require('../models/role.model');
const { Permission } = require('../models/permission.model');
const { Session } = require('../models/session.model');
const { hashPassword } = require('../utils/password');

let cookie;
let adminToken = null;
let adminUserId = null;

async function seedAdminUser() {
  const perms = await Permission.insertMany([
    { module: 'users', action: 'view' },
    { module: 'users', action: 'create' },
    { module: 'leads', action: 'view' },
  ], { ordered: false });

  const role = await Role.create({
    name: 'super_admin',
    displayName: 'Super Admin',
    permissions: perms.map(p => p._id),
    isSystemRole: true,
    isActive: true,
  });

  const passwordHash = await hashPassword('TestPass123!');
  const user = await User.create({
    email: 'testadmin@example.com',
    passwordHash,
    firstName: 'Test',
    lastName: 'Admin',
    role: role._id,
    isActive: true,
  });
  adminUserId = user._id;
  return user;
}

async function loginAdmin() {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'testadmin@example.com', password: 'TestPass123!' });
  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  cookie = res.headers["set-cookie"][0].split(";")[0];
  adminToken = res.body.data.accessToken;
  return adminToken;
}

describe('Authentication API', () => {
  beforeEach(async () => {
    await seedAdminUser();
    await loginAdmin();
  });



  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      expect(adminToken).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'testadmin@example.com', password: 'WrongPass123!' });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject deactivated account', async () => {
      await User.findByIdAndUpdate(adminUserId, { isActive: false });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'testadmin@example.com', password: 'TestPass123!' });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject missing fields', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: '', password: '' });
      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return user profile with valid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('testadmin@example.com');
    });

    it('should reject missing token', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid.token.here');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully', async () => {
      const res = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('POST /api/v1/auth/forgot-password', () => {
    it('should be disabled until secure recovery flow is approved', async () => {
      const res = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: 'testadmin@example.com' });
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/v1/auth/reset-password', () => {
    it('should be disabled until secure recovery flow is approved', async () => {
      const res = await request(app)
        .post('/api/v1/auth/reset-password')
        .send({ token: 'invalidtoken', password: 'NewPass123!' });
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/v1/auth/change-password', () => {
    it('should reject missing token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/change-password')
        .send({ currentPassword: 'TestPass123!', newPassword: 'NewPass123!' });
      expect(res.status).toBe(401);
    });
  });
  const refresh = value => request(app).post('/api/v1/auth/refresh').set('Cookie', value);
  const profile = token => request(app).get('/api/v1/auth/me').auth(token, { type: 'bearer' });

  it('rotates once, detects reuse and revokes the matching session', async () => {
    const result = await refresh(cookie).expect(200);
    expect(result.headers['set-cookie'][0]).toContain('Path=/api/v1/auth');
    expect(result.headers['set-cookie'][0]).toContain('HttpOnly');
    await profile(result.body.data.accessToken).expect(200);
    await refresh(cookie).expect(401);
    await profile(result.body.data.accessToken).expect(401);
  });

  it('allows only one concurrent rotation', async () => {
    const results = await Promise.all([refresh(cookie), refresh(cookie)]);
    expect(results.map(r => r.status).sort()).toEqual([200, 401]);
    await profile(adminToken).expect(401);
  });

  it('logs out via cookie after bearer expiry and isolates other logins', async () => {
    const original = adminToken;
    const firstCookie = cookie;
    await loginAdmin();
    await request(app).post('/api/v1/auth/logout').set('Cookie', firstCookie).auth(adminToken, { type: 'bearer' }).expect(403);
    const jwt = require('jsonwebtoken');
    const { sid, userId } = jwt.decode(original);
    const expired = jwt.sign({ sid, userId }, config.jwt.secret, { expiresIn: -1 });
    const result = await request(app).post('/api/v1/auth/logout').set('Cookie', firstCookie).auth(expired, { type: 'bearer' }).expect(200);
    expect(result.headers['set-cookie'][0]).toContain('refresh_token=;');
    await profile(original).expect(401);
    await refresh(firstCookie).expect(401);
    await profile(adminToken).expect(200);
  });

  it('denies inactive roles and expired sessions', async () => {
    await Role.updateMany({}, { isActive: false });
    await refresh(cookie).expect(401);
    await profile(adminToken).expect(401);
    await Role.updateMany({}, { isActive: true });
    await loginAdmin();
    await Session.updateMany({}, { expiresAt: new Date(0) });
    await profile(adminToken).expect(401);
    await refresh(cookie).expect(401);
  });

  it('changes password, invalidates sessions and permits immediate login', async () => {
    const newPassword = require('crypto').randomUUID();
    await request(app).post('/api/v1/auth/change-password').auth(adminToken, { type: 'bearer' })
      .send({ currentPassword: 'TestPass123!', newPassword }).expect(200);
    await profile(adminToken).expect(401);
    await refresh(cookie).expect(401);
    const result = await request(app).post('/api/v1/auth/login').send({ email: 'testadmin@example.com', password: newPassword }).expect(200);
    await profile(result.body.data.accessToken).expect(200);
  });

  it('redacts invalid input, rejects profile privilege changes and clears phone', async () => {
    const marker = require('crypto').randomUUID();
    const result = await request(app).post('/api/v1/auth/login').send({ password: marker }).expect(422);
    expect(result.text).not.toContain(marker);
    const put = body => request(app).put('/api/v1/auth/profile').auth(adminToken, { type: 'bearer' }).send(body);
    await put({ role: 'admin' }).expect(422);
    await put({ phone: '1234567890' }).expect(200);
    expect((await put({ phone: '' }).expect(200)).body.data.phone).toBe('');
  });

  it('resolves role names on update, invalidates both credentials and prevents revival on activation', async () => {
    const edit = await Permission.create({ module: 'users', action: 'edit' });
    await Role.updateOne({}, { $push: { permissions: edit.id } });
    const manager = await Role.create({ name: 'sales_manager', displayName: 'Manager' });
    await Role.create({ name: 'sales_executive', displayName: 'Executive' });
    const password = require('crypto').randomUUID();
    const email = 'other@example.test';
    const target = await User.create({ email, passwordHash: await hashPassword(password),
      firstName: 'Other', lastName: 'User', role: manager.id });
    const path = '/api/v1/users/' + target.id;
    const admin = req => req.auth(adminToken, { type: 'bearer' });
    const login = () => request(app).post('/api/v1/auth/login').send({ email, password }).expect(200);
    const original = await login();
    await admin(request(app).put(path)).send({ role: 'sales_executive' }).expect(200);
    await profile(original.body.data.accessToken).expect(401);
    await refresh(original.headers['set-cookie'][0].split(';')[0]).expect(401);
    const changed = await login();
    expect(changed.body.data.user.role).toBe('sales_executive');
    await admin(request(app).patch(path + '/deactivate')).expect(200);
    await admin(request(app).patch(path + '/activate')).expect(200);
    await profile(changed.body.data.accessToken).expect(401);
    await admin(request(app).get('/api/v1/users?limit=101')).expect(400);
    const list = await admin(request(app).get('/api/v1/users?search=example.test')).expect(200);
    expect(list.body.data.users).toHaveLength(1);
    await admin(request(app).put('/api/v1/users/' + adminUserId)).send({ role: manager.id }).expect(403);
  });

  it.each(['super_admin', 'admin', 'sales_manager', 'sales_executive'])('caps stale grants for %s', async name => {
    const grants = await Permission.insertMany(['masters:view','employees:view','users:edit','masters:create'].map(key => {
      const [module, action] = key.split(':');
      return { module, action };
    }));
    await Role.updateOne({}, { name, $push: { permissions: { $each: grants.map(p => p.id) } } });
    await loginAdmin();
    const staff = ['super_admin', 'admin'].includes(name);
    const auth = req => req.auth(adminToken, { type: 'bearer' });
    await auth(request(app).get('/api/v1/users')).expect(name === 'super_admin' ? 200 : 403);
    await auth(request(app).get('/api/v1/employees')).expect(staff ? 200 : 403);
    await auth(request(app).get('/api/v1/masters')).expect(staff ? 200 : 403);
    await auth(request(app).post('/api/v1/masters')).send({ source: 'website' }).expect(staff ? 201 : 403);
    await auth(request(app).put('/api/v1/users/' + adminUserId)).send({ isActive: false }).expect(403);
    await auth(request(app).patch('/api/v1/users/' + adminUserId + '/deactivate')).expect(403);
  });
});
