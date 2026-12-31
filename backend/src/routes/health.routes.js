const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');

/**
 * @swagger
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Basic health check
 *     description: Returns service liveness and basic runtime information.
 *     responses:
 *       200:
 *         description: Service healthy
 *       500:
 *         description: Server error
 */
router.get('/', healthController.getHealth);

/**
 * @swagger
 * /health/live:
 *   get:
 *     tags: [Health]
 *     summary: Liveness probe
 *     description: Returns process liveness information.
 *     responses:
 *       200:
 *         description: Service alive
 */
router.get('/live', healthController.getLiveness);

/**
 * @swagger
 * /health/ready:
 *   get:
 *     tags: [Health]
 *     summary: Readiness probe
 *     description: Returns readiness information including database connection state.
 *     responses:
 *       200:
 *         description: Service ready
 *       503:
 *         description: Service not ready (database unavailable)
 */
router.get('/ready', healthController.getReadiness);

module.exports = router;