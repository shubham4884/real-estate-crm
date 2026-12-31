const express = require('express');
const router = express.Router();
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./User.routes');
const masterRoutes = require('./master.routes');
const employeeRoutes = require('./Employee.routes');

/**
 * @swagger
 * /api/v1:
 *   get:
 *     tags: [API Info]
 *     summary: API version information
 *     description: Returns information about the API version and available endpoints.
 *     responses:
 *       200:
 *         description: API version info
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Real Estate CRM API',
    version: 'v1',
    endpoints: {
      health: '/health',
      auth: '/auth',
      masters: '/masters',
      users: '/users',
      employees: '/employees',
      swagger: '/api-docs',
    },
  });
});

// Mount versioned health routes
router.use('/health', healthRoutes);

// Mount auth routes
router.use('/auth', authRoutes);

// Mount master data routes
router.use('/masters', masterRoutes);

// Mount user data routes
router.use('/users', userRoutes);
router.use('/employees', employeeRoutes);

// Future feature routes (Phase 5+) will be mounted here

module.exports = router;
