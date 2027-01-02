const rateLimit = require('express-rate-limit');
const limits = require('../config').rateLimit;

/**
 * Global rate limiting middleware to protect the API from brute-force / DDoS.
 * Per requirements: rate limiting is a mandatory non-functional security control.
 */
const globalLimiter = rateLimit({
  windowMs: limits.globalWindowMs, // 15 minutes
  max: limits.globalMax, // Limit each IP to 500 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});

// More restrictive limiter for auth-related endpoints
const authLimiter = rateLimit({
  windowMs: limits.authWindowMs, // 15 minutes
  max: limits.authMax, // Limit each IP to 50 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
  },
});

module.exports = { globalLimiter, authLimiter };