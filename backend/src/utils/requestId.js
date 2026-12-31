const { randomUUID } = require('crypto');

/**
 * Middleware to generate a unique request ID for every request.
 * Helps trace logs and correlate responses with logs.
 */
const requestId = (req, res, next) => {
  req.id = req.headers['x-request-id'] || randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
};

module.exports = requestId;