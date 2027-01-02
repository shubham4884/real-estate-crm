const express = require('express');
const router = express.Router();
const userController = require('../controllers/User.controller');
const { authenticate } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { fields } = require('../validators/auth.validator');
const writable = 'email password firstName lastName phone role teamId isActive'.split(' ');
router.param('id', (req, res, next, id) => /^[a-f0-9]{24}$/i.test(id)
  ? next() : require('../utils/apiResponse').badRequest(res));

router.get('/', authenticate, requirePermission('users', 'view'), userController.getUsers);
router.get('/:id', authenticate, requirePermission('users', 'view'), userController.getUserById);
router.post('/', authenticate, requirePermission('users', 'create'), fields(writable, 'email password firstName lastName role'.split(' ')), userController.createUser);
router.put('/:id', authenticate, requirePermission('users', 'edit'), fields(writable.filter(k => k !== 'password')), userController.updateUser);
router.patch('/:id/activate', authenticate, requirePermission('users', 'edit'), userController.activateUser);
router.patch('/:id/deactivate', authenticate, requirePermission('users', 'edit'), userController.deactivateUser);

module.exports = router;
