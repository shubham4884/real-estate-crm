const ApiResponse = {
  /**
   * Success response wrapper.
   * @param {import('express').Response} res - Express response
   * @param {object|null} data - Response data
   * @param {string} message - Success message
   * @param {number} statusCode - HTTP status code
   * @returns {object} Express JSON response
   */
  success(res, data = null, message = 'Success', statusCode = 200) {
    const response = {
      success: true,
      message,
    };

    if (data !== null && data !== undefined) {
      response.data = data;
    }

    return res.status(statusCode).json(response);
  },

  created(res, data = null, message = 'Resource created successfully') {
    return this.success(res, data, message, 201);
  },

  noContent(res, message = 'Success') {
    return res.status(204).end();
  },

  /**
   * Paginated success response wrapper.
   * @param {object} res - Express response
   * @param {object} payload - { items, page, limit, total, totalPages }
   * @param {string} message - Success message
   * @returns {object} Express JSON response
   */
  paginated(res, payload, message = 'Resources retrieved successfully') {
    const { items, page, limit, total, totalPages } = payload;
    return res.status(200).json({
      success: true,
      message,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  },

  /**
   * Error response wrapper.
   * @param {object} res - Express response
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {Array|null} errors - Field-level errors
   * @param {string|null} code - Machine-readable error code
   * @returns {object} Express JSON response
   */
  error(res, message = 'Internal Server Error', statusCode = 500, errors = null, code = null) {
    const response = {
      success: false,
      message,
    };

    if (code !== null) {
      response.code = code;
    }

    if (errors !== null && errors !== undefined) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  },

  badRequest(res, message = 'Bad Request', errors = null) {
    return this.error(res, message, 400, errors, 'BAD_REQUEST');
  },

  unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, 401, null, 'UNAUTHORIZED');
  },

  forbidden(res, message = 'Forbidden') {
    return this.error(res, message, 403, null, 'FORBIDDEN');
  },

  notFound(res, message = 'Resource not found') {
    return this.error(res, message, 404, null, 'NOT_FOUND');
  },

  conflict(res, message = 'Conflict', errors = null) {
    return this.error(res, message, 409, errors, 'CONFLICT');
  },

  unprocessableEntity(res, message = 'Unprocessable Entity', errors = null) {
    return this.error(res, message, 422, errors, 'VALIDATION_ERROR');
  },

  tooManyRequests(res, message = 'Too Many Requests') {
    return this.error(res, message, 429, null, 'RATE_LIMIT_EXCEEDED');
  },

  internalServerError(res, message = 'Internal Server Error') {
    return this.error(res, message, 500, null, 'INTERNAL_SERVER_ERROR');
  },
};

module.exports = ApiResponse;
