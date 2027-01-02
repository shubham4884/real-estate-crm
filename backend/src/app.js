const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const logger = require('./utils/logger');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middleware/errorHandler');
const ApiResponse = require('./utils/apiResponse');
const requestId = require('./utils/requestId');
const { globalLimiter } = require('./middleware/rateLimit');
const healthRoutes = require('./routes/health.routes');

const app = express();

// ---------------------------------------------------------------------------
// Middleware execution order (critical - must be preserved):
//   1. requestId            - assigns a unique ID to every request
//   2. helmet               - secure HTTP headers
//   3. cors                 - cross-origin resource sharing policy
//   4. cookieParser         - parse HttpOnly cookies (refresh token)
//   5. body parsing         - JSON / urlencoded payload parsing
//   6. rate limiting        - global request throttling
//   7. morgan logging       - HTTP request logging (redaction-safe)
//   8. health routes        - /health endpoints
//   9. API docs             - Swagger UI
//   10. API versioning      - /api/v1 mounted routes
//   11. 404 handler         - unknown route handling
//   12. error handler       - centralized error handling
// ---------------------------------------------------------------------------

// 1. Request ID generation
app.use(requestId);

// 2. Security headers
app.use(helmet());
app.set('query parser', 'simple');
if (config.isProd) {
  app.set('trust proxy', 'loopback');
  app.use((req, res, next) => req.secure ? next() : ApiResponse.forbidden(res, 'HTTPS required'));
}
app.use((req, res, next) => {
  if (req.headers.origin && ![config.cors.origin].flat().includes(req.headers.origin)) {
    return ApiResponse.forbidden(res);
  }
  for (const [key, value] of Object.entries(req.query)) {
    if (!['page','limit','role','search','isActive','department','source','status','type'].includes(key) ||
        typeof value !== 'string' || value.length > 100 ||
        (key === 'page' && !/^[1-9]\d{0,5}$/.test(value)) ||
        (key === 'limit' && !/^([1-9]\d?|100)$/.test(value)) ||
        (key === 'isActive' && !['true','false',''].includes(value))) return ApiResponse.badRequest(res);
  }
  next();
});

// 3. CORS configuration
const corsOptions = {
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id'],
};

app.use(cors(corsOptions));

// 4. Cookie parser (for HttpOnly refresh tokens)
app.use(cookieParser());

// 5. Body parsing middleware
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// 6. Rate limiting (global)
app.use(globalLimiter);

// 7. HTTP request logging (skip health checks to reduce noise)
app.use(morgan(':method :status :response-time ms', {
  skip: (req) => config.isTest || req.path.startsWith('/health'),
  stream: {
    write: (message) => logger.info(message.trim()),
  },
}));

// 8. Health check endpoints
app.use('/health', healthRoutes);

// 9. Swagger documentation
if (config.swagger.enabled) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Real Estate CRM API Documentation',
  }));

  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
}

// 10. API versioning
app.use(config.apiPrefix, require('./routes/v1.routes'));

// 11. 404 handler for unmatched API routes
app.use((req, res) => ApiResponse.notFound(res));

// 12. Global error handler (must be last)
app.use(errorHandler);

module.exports = app;