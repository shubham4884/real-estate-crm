const request = require('supertest');
const app = require('../app');
const config = require('../config');

describe('Backend Foundation Integration Tests', () => {
  it('rejects invalid security configuration', () => {
    const validate = require('../config/validation');
    const old = { ...config };
    try {
      Object.assign(config, { isProd: true, apiPrefix: '/api/*', port: NaN,
        jwt: { secret: 'short', refreshSecret: 'short', expiresIn: '5', refreshExpiresIn: '0s' },
        cors: { origin: '*' } });
      expect(validate).toThrow(/JWT keys/);
      expect(validate).toThrow(/token lifetime/);
      expect(validate).toThrow(/CORS/);
      expect(validate).toThrow(/API_PREFIX/);
      expect(validate).toThrow(/PORT/);
    } finally { Object.assign(config, old); }
    expect(validate).not.toThrow();
  });

  it('sets CSP, redacts malformed JSON and rejects duplicate query values', async () => {
    const health = await request(app).get('/health/ready').expect(200);
    expect(health.headers['content-security-policy']).toBeTruthy();
    expect(health.body.data.database).toEqual({ status: 'connected' });
    await request(app).get('/api/v1/users?page=1&page=2').expect(400);
    const bad = await request(app).post('/api/v1/auth/login').type('json').send('{"password":"marker"').expect(400);
    expect(bad.text).not.toContain('marker');
    await request(app).post('/api/v1/auth/refresh').set('Origin', 'https://untrusted.example').expect(403);
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('healthy');
      expect(res.body.data.environment).toBe(config.env);
      expect(res.headers['x-request-id']).toBeDefined();
    });
  });

  describe('GET /health/live', () => {
    it('should return live status', async () => {
      const res = await request(app).get('/health/live');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('live');
    });
  });

  describe('GET /health/ready', () => {
    it('should return ready status when database is connected', async () => {
      const res = await request(app).get('/health/ready');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ready');
      expect(res.body.data.database.status).toBe('connected');
    });
  });

  describe('GET /api/v1', () => {
    it('should return api version info', async () => {
      const res = await request(app).get('/api/v1');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.version).toBe('v1');
      expect(res.body.endpoints).toBeDefined();
    });
  });

  describe('GET /api/v1/nonexistent', () => {
    it('should return 404 for unknown routes', async () => {
      const res = await request(app).get('/api/v1/nonexistent');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  describe('GET /api-docs', () => {
    it('should serve swagger documentation', async () => {
      const res = await request(app).get('/api-docs/');
      expect(res.status).toBe(200);
      expect(res.text).toContain('swagger-ui');
    });
  });
});