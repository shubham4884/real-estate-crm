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
  if (!/^([/][a-zA-Z0-9_-]+)+$/.test(config.apiPrefix)) {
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

  const { secret, refreshSecret, expiresIn, refreshExpiresIn } = config.jwt;
  for (const duration of [expiresIn, refreshExpiresIn]) {
    if (!/^[1-9]\d{0,5}[smhd]$/.test(duration) || Number(duration.slice(0, -1)) * ({ s: 1000, m: 60000, h: 3600000, d: 86400000 })[duration.at(-1)] > 365 * 86400000) {
      errors.push('Invalid token lifetime');
    }
  }
  for (const origin of [config.cors.origin].flat()) {
    try {
      const url = new URL(origin);
      if (url.origin !== origin || !['http:', 'https:'].includes(url.protocol) ||
          (config.isProd && url.protocol !== 'https:') || origin.includes('*')) throw new Error();
    } catch { errors.push('Invalid CORS origin'); }
  }
  if (secret === refreshSecret) errors.push('Use independent JWT keys');
  if (config.isProd) {
    if (!process.env.MONGODB_URI || !/^mongodb(?:\+srv)?:\/\/[^/]+\/[\w-]+(?:\?|$)/.test(config.mongodb.uri)) {
      errors.push('Explicit production database required');
    }
    for (const key of [secret, refreshSecret]) {
      if (!key || key.trim().length < 32 || new Set(key).size < 12 ||
          /placeholder|default|change.?me|your.secret|development|dev-secret|example/i.test(key)) {
        errors.push('Strong production JWT keys required');
      }
    }
  }

  if (errors.length > 0) {
    const message = `Invalid application configuration:\n- ${errors.join('\n- ')}`;
    throw new Error(message);
  }
};

module.exports = validateConfig;