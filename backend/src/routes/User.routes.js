const express = require('express');
const router = express.Router();
const userController = require('../controllers/User.controller');
const { authenticate } = require('../middleware/auth');
const { requireRole, requirePermission } = require('../middleware/rbac');

router.get('/', authenticate, requirePermission('users', 'view'), userController.getUsers);
router.get('/:id', authenticate, requirePermission('users', 'view'), userController.getUserById);
router.post('/', authenticate, requireRole('super_admin'), userController.createUser);
router.put('/:id', authenticate, requirePermission('users', 'edit'), userController.updateUser);
router.patch('/:id/activate', authenticate, requirePermission('users', 'edit'), userController.activateUser);
router.patch('/:id/deactivate', authenticate, requirePermission('users', 'edit'), userController.deactivateUser);

module.exports = router;
