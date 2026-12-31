const mongoose = require('mongoose');
const config = require('./index');
const logger = require('../utils/logger');

let isConnected = false;

/**
 * Establishes a MongoDB connection with event listeners and reconnection handling.
 */
const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);

    const connection = await mongoose.connect(config.mongodb.uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxIdleTimeMS: 30000,
    });

    isConnected = true;
    logger.info(`MongoDB Connected: ${connection.connection.host}`);

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
      isConnected = true;
    });

    return connection;
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    throw error;
  }
};

/**
 * Returns whether the current Mongoose connection is ready/connected.
 */
const isReady = () => mongoose.connection.readyState === 1;

/**
 * Closes the MongoDB connection (used during graceful shutdown).
 */
const disconnectDB = async () => {
  if (isConnected) {
    await mongoose.connection.close();
    isConnected = false;
    logger.info('MongoDB connection closed');
  }
};

module.exports = { connectDB, disconnectDB, isReady };
