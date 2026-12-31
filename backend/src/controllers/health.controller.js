const mongoose = require('mongoose');
const ApiResponse = require('../utils/apiResponse');

/**
 * GET /health
 * Basic health check that verifies process liveness.
 */
const getHealth = (req, res) => {
  return ApiResponse.success(
    res,
    {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      requestId: req.id,
    },
    'Service is healthy'
  );
};

/**
 * GET /health/ready
 * Readiness probe: verifies that MongoDB is connected and ready.
 */
const getReadiness = (req, res) => {
  const dbState = mongoose.connection.readyState; // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
  const dbStatus = dbState === 1 ? 'connected' : 'not connected';

  if (dbState !== 1) {
    return ApiResponse.error(
      res,
      'Service is not ready: database not connected',
      503,
      null,
      'NOT_READY'
    );
  }

  return ApiResponse.success(
    res,
    {
      status: 'ready',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: dbStatus,
        host: mongoose.connection.host,
        name: mongoose.connection.name,
      },
      requestId: req.id,
    },
    'Service is ready'
  );
};

/**
 * GET /health/live
 * Liveness probe: verifies that the process is alive.
 */
const getLiveness = (req, res) => {
  return ApiResponse.success(
    res,
    {
      status: 'live',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      requestId: req.id,
    },
    'Service is alive'
  );
};

module.exports = {
  getHealth,
  getReadiness,
  getLiveness,
};