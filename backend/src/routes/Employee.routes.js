const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/Employee.controller');
const { authenticate } = require('../middleware/auth');
const { requireRole, requirePermission } = require('../middleware/rbac');

router.get('/', authenticate, requirePermission('employees', 'view'), employeeController.getEmployees);
router.get('/:id', authenticate, requirePermission('employees', 'view'), employeeController.getEmployeeById);
router.post('/', authenticate, requireRole('super_admin'), employeeController.createEmployee);
router.put('/:id', authenticate, requirePermission('employees', 'edit'), employeeController.updateEmployee);
router.patch('/:id/activate', authenticate, requirePermission('employees', 'edit'), employeeController.activateEmployee);
router.patch('/:id/deactivate', authenticate, requirePermission('employees', 'edit'), employeeController.deactivateEmployee);

module.exports = router;
