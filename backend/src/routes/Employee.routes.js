const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/Employee.controller');
const { authenticate } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { fields } = require('../validators/auth.validator');
const writable = 'userId employeeId firstName lastName email phone department position managerId team isActive hireDate salary'.split(' ');
router.param('id', (req, res, next, id) => /^[a-f0-9]{24}$/i.test(id)
  ? next() : require('../utils/apiResponse').badRequest(res));

router.get('/', authenticate, requirePermission('employees', 'view'), employeeController.getEmployees);
router.get('/:id', authenticate, requirePermission('employees', 'view'), employeeController.getEmployeeById);
router.post('/', authenticate, requirePermission('employees', 'create'), fields(writable, 'userId employeeId firstName lastName email'.split(' ')), employeeController.createEmployee);
router.put('/:id', authenticate, requirePermission('employees', 'edit'), fields(writable.filter(k => k !== 'password')), employeeController.updateEmployee);
router.patch('/:id/activate', authenticate, requirePermission('employees', 'edit'), employeeController.activateEmployee);
router.patch('/:id/deactivate', authenticate, requirePermission('employees', 'edit'), employeeController.deactivateEmployee);

module.exports = router;
