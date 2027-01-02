const crypto = require('node:crypto');
const name = 'crm_test_' + crypto.randomUUID().replaceAll('-', '');
const uri = 'mongodb://127.0.0.1:27017/' + name;
Object.assign(process.env, {
  NODE_ENV: 'test', MONGODB_URI_TEST: uri, API_PREFIX: '/api/v1',
  JWT_SECRET: crypto.randomBytes(32).toString('hex'),
  JWT_REFRESH_SECRET: crypto.randomBytes(32).toString('hex'),
  JWT_EXPIRES_IN: '15m', JWT_REFRESH_EXPIRES_IN: '7d',
  CORS_ORIGIN: 'http://localhost:4200', SWAGGER_ENABLED: 'true'
});
const mongoose = require('mongoose');
const config = require('./src/config');
let db;
function guard() {
  if (!db || db !== mongoose.connection.db || db.databaseName !== name ||
      mongoose.connection.host !== '127.0.0.1' || config.mongodb.uri !== uri ||
      !config.isTest || process.env.MONGODB_URI?.includes(name)) {
    throw new Error('Unsafe test database');
  }
}
beforeAll(async () => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { directConnection: true, autoCreate: false, autoIndex: false, serverSelectionTimeoutMS: 5000 });
  const candidate = mongoose.connection.db;
  if ((await candidate.listCollections().toArray()).length) throw new Error('Expected empty test database');
  db = candidate;
  guard();
  for (const model of Object.values(mongoose.models)) await model.createIndexes();
});
afterEach(async () => {
  guard();
  for (const collection of Object.values(mongoose.connection.collections)) await collection.deleteMany({});
});
afterAll(async () => {
  try {
    guard();
    await db.dropDatabase();
  } finally {
    await mongoose.disconnect();
  }
});
