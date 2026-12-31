const app = require('./app');
const config = require('./config');
const { connectDB, disconnectDB } = require('./config/database');
const validateConfig = require('./config/validation');
const logger = require('./utils/logger');

const startServer = async () => {
  try {
    // Validate configuration before starting
    validateConfig();

    // Connect to MongoDB
    await connectDB();

    logger.info('MongoDB connection established successfully');

    // Start HTTP server
    const server = app.listen(config.port, () => {
      logger.info(`Server running in ${config.env} mode on port ${config.port}`);
      logger.info(`API prefix: ${config.apiPrefix}`);
      logger.info(`Health check: http://localhost:${config.port}/health/ready`);
      if (config.swagger.enabled) {
        logger.info(`API Documentation: http://localhost:${config.port}/api-docs`);
      }
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${config.port} is already in use`);
      } else {
        logger.error(`Server error: ${error.message}`);
      }
      process.exit(1);
    });

    return server;
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  // Server object is resolved in shutdown to handle both running and exported cases
  const httpServer = global.__httpServer;
  if (!httpServer) {
    logger.info('No HTTP server to shutdown');
    process.exit(0);
  }

  // Force close after 10 seconds
  const forceCloseTimer = setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
  forceCloseTimer.unref();

  // Close HTTP server (stops accepting new connections)
  await new Promise((resolve) => httpServer.close(resolve));
  logger.info('HTTP server closed');

  try {
    // Close MongoDB connection
    await disconnectDB();
    logger.info('MongoDB connection closed');
    process.exit(0);
  } catch (error) {
    logger.error(`Error during shutdown: ${error.message}`);
    process.exit(1);
  }
};

// Handle termination signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}`, { stack: error.stack });
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});

// Track the HTTP server for graceful shutdown
const originalListen = app.listen.bind(app);
app.listen = (port, ...args) => {
  const server = originalListen(port, ...args);
  global.__httpServer = server;
  return server;
};

// Start the server
if (require.main === module) {
  startServer();
}

// Export for testing
module.exports = { startServer, shutdown };