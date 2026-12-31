const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const config = require('../config');
const { User } = require('../models/user.model');
const { Role } = require('../models/role.model');
const { Permission } = require('../models/permission.model');
const { Session } = require('../models/session.model');
const { hashPassword } = require('../utils/password');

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
  adminToken = res.body.data.accessToken;
  return adminToken;
}

describe('Authentication API', () => {
  beforeEach(async () => {
    await seedAdminUser();
    await loginAdmin();
  });

  afterEach(async () => {
    if (mongoose.connection.readyState !== 0) {
      await User.deleteMany({});
      await Role.deleteMany({});
      await Permission.deleteMany({});
      await Session.deleteMany({});
    }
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
    it('should return success for valid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: 'testadmin@example.com' });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('POST /api/v1/auth/reset-password', () => {
    it('should reject invalid token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/reset-password')
        .send({ token: 'invalidtoken', password: 'NewPass123!' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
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
});