const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const parseCorsOrigin = (origin) => {
  const originValue = origin || 'http://localhost:4200';
  // Comma-separated list of allowed origins
  if (originValue.includes(',')) {
    return originValue.split(',').map((o) => o.trim());
  }
  return originValue;
};

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT ?? 3000),
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  isProd,
  isTest,
  mongodb: {
    uri: isTest
      ? (process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/real-estate-crm-test')
      : (process.env.MONGODB_URI || 'mongodb://localhost:27017/real-estate-crm'),
    uriTest: process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/real-estate-crm-test',
  },
  jwt: {
    secret: process.env.JWT_SECRET || (isProd ? undefined : require('crypto').randomBytes(32).toString('hex')),
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || (isProd ? undefined : require('crypto').randomBytes(32).toString('hex')),
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  cors: {
    origin: parseCorsOrigin(process.env.CORS_ORIGIN),
  },
  rateLimit: {
    globalWindowMs: 15 * 60 * 1000, // 15 minutes
    globalMax: 500,
    authWindowMs: 15 * 60 * 1000,
    authMax: 50,
  },
  swagger: {
    enabled: !isProd && process.env.SWAGGER_ENABLED !== 'false',
  },
  logging: {
    level: process.env.LOG_LEVEL || (isProd ? 'info' : 'debug'),
  },
};

module.exports = config;