const { Employee } = require('../models/employee.model');
const { User } = require('../models/user.model');
const { Session } = require('../models/session.model');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Employee changes must not become an indirect way to revoke a higher role's sessions.
async function mayManage(req, userId) {
  const account = await User.findById(userId).populate('role');
  return account?.role && (req.user.role === 'super_admin' || account.role.name !== 'super_admin');
}

/**
 * GET /api/v1/employees
 * Get all employees with optional filtering
 */
const getEmployees = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.isActive) {
    filter.isActive = req.query.isActive === 'true';
  }
  if (req.query.department) {
    filter.department = req.query.department;
  }

  const employees = await Employee.find(filter)
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .select('-userId');

  const total = await Employee.countDocuments(filter);

  return ApiResponse.success(res, {
    employees,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  }, 'Employees retrieved successfully');
});

/**
 * GET /api/v1/employees/:id
 * Get a single employee by ID
 */
const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id).populate('userId', 'firstName lastName email');
  if (!employee) {
    return ApiResponse.notFound(res, 'Employee not found');
  }
  return ApiResponse.success(res, employee);
});

/**
 * POST /api/v1/employees
 * Create a new employee
 */
const createEmployee = asyncHandler(async (req, res) => {
  const { userId, employeeId, firstName, lastName, email, phone, department, position, managerId, team, isActive, hireDate, salary } = req.body;

  // Check if employee already exists
  const existingEmployee = await Employee.findOne({ employeeId });
  if (existingEmployee) {
    return ApiResponse.conflict(res, 'Employee already exists');
  }

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }

  if (!await mayManage(req, userId)) return ApiResponse.forbidden(res);
  const employee = await Employee.create({
    userId,
    employeeId,
    firstName,
    lastName,
    email,
    phone,
    department,
    position,
    managerId,
    team,
    isActive: isActive !== false,
    hireDate: hireDate || new Date(),
    salary,
  });

  return ApiResponse.created(res, {
    id: employee._id,
    employeeId: employee.employeeId,
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    department: employee.department,
    position: employee.position,
    isActive: employee.isActive,
    hireDate: employee.hireDate,
  }, 'Employee created successfully');
});

/**
 * PUT /api/v1/employees/:id
 * Update an employee
 */
const updateEmployee = asyncHandler(async (req, res) => {
  const target = await Employee.findById(req.params.id);
  if (!target) return ApiResponse.notFound(res);
  if (!await mayManage(req, target.userId)) return ApiResponse.forbidden(res);
  const { userId, employeeId, firstName, lastName, email, phone, department, position, managerId, team, isActive, hireDate, salary } = req.body;

  if (userId && !target.userId.equals(userId)) return ApiResponse.badRequest(res, 'Account link cannot be changed');
  const updateData = {
    ...(userId && { userId }),
    ...(employeeId && { employeeId }),
    ...(firstName && { firstName }),
    ...(lastName && { lastName }),
    ...(email && { email }),
    ...(phone && { phone }),
    ...(department && { department }),
    ...(position && { position }),
    ...(managerId && { managerId }),
    ...(team && { team }),
    ...(isActive !== undefined && { isActive }),
    ...(hireDate && { hireDate }),
    ...(salary && { salary }),
  };

  const employee = await Employee.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('userId', 'firstName lastName email');

  if (!employee) {
    return ApiResponse.notFound(res, 'Employee not found');
  }

  if (isActive === false && employee.userId) await Session.updateMany({ userId: employee.userId._id }, { revoked: true });
  return ApiResponse.success(res, employee, 'Employee updated successfully');
});

/**
 * PATCH /api/v1/employees/:id/activate
 * Activate an employee
 */
const activateEmployee = asyncHandler(async (req, res) => {
  const target = await Employee.findById(req.params.id);
  if (!target) return ApiResponse.notFound(res);
  if (!await mayManage(req, target.userId)) return ApiResponse.forbidden(res);
  const employee = await Employee.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true }).populate('userId', 'firstName lastName email');
  if (!employee) {
    return ApiResponse.notFound(res, 'Employee not found');
  }
  return ApiResponse.success(res, employee, 'Employee activated successfully');
});

/**
 * PATCH /api/v1/employees/:id/deactivate
 * Deactivate an employee
 */
const deactivateEmployee = asyncHandler(async (req, res) => {
  const target = await Employee.findById(req.params.id);
  if (!target) return ApiResponse.notFound(res);
  if (!await mayManage(req, target.userId)) return ApiResponse.forbidden(res);
  const employee = await Employee.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }).populate('userId', 'firstName lastName email');
  if (!employee) {
    return ApiResponse.notFound(res, 'Employee not found');
  }

  // Revoke all sessions for this user
  await Session.updateMany({ userId: employee.userId._id || employee.userId }, { revoked: true });

  return ApiResponse.success(res, employee, 'Employee deactivated successfully');
});

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  activateEmployee,
  deactivateEmployee,
};
