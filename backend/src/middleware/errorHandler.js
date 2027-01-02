const api = require('../utils/apiResponse');
const logger = require('../utils/logger');

module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return api.conflict(res);
  if (error.name === 'ValidationError') return api.unprocessableEntity(res);
  if (error.status === 413) return api.error(res, 'Payload too large', 413);
  if (error.status === 400 || error.name === 'CastError') return api.badRequest(res);
  logger.error('Request failed ' + req.id);
  return api.internalServerError(res);
};
