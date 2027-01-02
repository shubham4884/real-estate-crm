const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const { loginValidation, changePasswordValidation, profileValidation } = require('../validators/auth.validator');

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.post('/login', authLimiter, loginValidation, authController.login);
router.post('/refresh', authLimiter, authController.refreshToken);
router.post('/logout', authController.logout);
// Password recovery is disabled until a secure recovery flow is approved.

// Protected routes
router.post('/change-password', authenticate, changePasswordValidation, authController.changePassword);
router.get('/me', authenticate, authController.getProfile);
router.put('/profile', authenticate, profileValidation, authController.updateProfile);

module.exports = router;
