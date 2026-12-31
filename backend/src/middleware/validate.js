const { validationResult } = require('express-validator');
const ApiResponse = require('../utils/apiResponse');

/**
 * Middleware that collects express-validator validation results
 * and returns a standardized 422 response when validation fails.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
      value: e.value !== undefined ? e.value : undefined,
    }));

    return ApiResponse.unprocessableEntity(res, 'Validation failed', formattedErrors);
  }

  next();
};

module.exports = validate;