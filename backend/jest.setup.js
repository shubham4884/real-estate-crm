const mongoose = require('mongoose');
const config = require('./src/config');

// Set test environment
process.env.NODE_ENV = 'test';

// Increase timeout for database operations
jest.setTimeout(10000);

// Global test setup
beforeAll(async () => {
  // Connect to test database
  await mongoose.connect(config.mongodb.uriTest, {
    maxPoolSize: 10,
  });
});

// Global test teardown
afterAll(async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
    }
  } catch (e) {
    // Ignore teardown errors
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});

// Clear all collections after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
