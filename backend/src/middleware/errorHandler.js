const logger = require('../utils/logger');
const ApiResponse = require('../utils/apiResponse');

/**
 * Centralized global error handling middleware.
 * Handles Mongoose errors, JWT errors, validation errors and generic errors.
 */
const errorHandler = (err, req, res, next) => {
  const requestId = req.id || 'unknown';

  // Log the error with sanitized information (no sensitive data in logs)
  logger.error(`${err.name}: ${err.message}`, {
    requestId,
    path: req.path,
    method: req.method,
    statusCode: err.statusCode || 500,
    stack: err.stack,
    userId: req.user ? req.user.id : undefined,
  });

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
      value: e.value,
    }));
    return ApiResponse.unprocessableEntity(res, 'Validation failed', errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return ApiResponse.conflict(res, `${field} '${value}' already exists`);
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return ApiResponse.badRequest(res, `Invalid ${err.path}: ${err.value}`);
  }

  // JWT errors (framework-agnostic; kept for safety when auth middleware throws)
  if (err.name === 'JsonWebTokenError') {
    return ApiResponse.unauthorized(res, 'Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    return ApiResponse.unauthorized(res, 'Token expired');
  }

  // express-validator errors (handled via validationResult but kept as fallback)
  if (err.array && typeof err.array === 'function') {
    const errors = err.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
    return ApiResponse.unprocessableEntity(res, 'Validation failed', errors);
  }

  // Rate limit exceeded
  if (err.name === 'RateLimitError' || err.status === 429) {
    return ApiResponse.tooManyRequests(res, 'Too many requests. Please try again later.');
  }

  // Custom error with status code
  const statusCode = err.statusCode || err.status || 500;

  // Generic error messages in production should not leak internal details
  let message = err.message;
  if (statusCode >= 500) {
    message = 'Internal Server Error';
  }

  return ApiResponse.error(res, message, statusCode);
};

module.exports = errorHandler;