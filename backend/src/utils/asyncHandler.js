/**
 * Wraps an async route handler and forwards rejections to Express error handling middleware.
 * Eliminates the need for try/catch blocks in every controller.
 *
 * @param {Function} fn - Async function (req, res, next) => Promise
 * @returns {Function} Express middleware wrapper
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;