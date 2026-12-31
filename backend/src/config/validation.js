const config = require('./index');

/**
 * Validates the entire application configuration at boot time.
 * Exits the process with a descriptive message when critical values are missing.
 */
const validateConfig = () => {
  const errors = [];

  // Validate NODE_ENV
  const validEnvs = ['development', 'production', 'test'];
  if (!validEnvs.includes(config.env)) {
    errors.push(`NODE_ENV must be one of: ${validEnvs.join(', ')}`);
  }

  // Validate PORT
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    errors.push(`PORT must be an integer between 1 and 65535 (received: ${config.port})`);
  }

  // Validate API_PREFIX
  if (!config.apiPrefix.startsWith('/')) {
    errors.push('API_PREFIX must start with "/"');
  }

  // Validate MONGODB_URI
  if (!config.mongodb.uri) {
    errors.push('MONGODB_URI must be set');
  } else {
    const parsedUri = config.mongodb.uri;
    if (!parsedUri.startsWith('mongodb://') && !parsedUri.startsWith('mongodb+srv://')) {
      errors.push('MONGODB_URI must start with mongodb:// or mongodb+srv://');
    }
  }

  // Validate JWT secret in production (never allow defaults in production)
  if (config.env === 'production') {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'default-dev-secret') {
      errors.push('JWT_SECRET must be set and must not be the default in production');
    }
    if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET === 'default-dev-refresh-secret') {
      errors.push('JWT_REFRESH_SECRET must be set and must not be the default in production');
    }
  }

  if (errors.length > 0) {
    const message = `Invalid application configuration:\n- ${errors.join('\n- ')}`;
    throw new Error(message);
  }
};

module.exports = validateConfig;