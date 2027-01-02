const { User } = require('../models/user.model');
const { Role } = require('../models/role.model');
const { Session } = require('../models/session.model');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { hashPassword } = require('../utils/password');
const resolveRole = role => Role.findOne({
  isActive: true, ...(/^[a-f0-9]{24}$/i.test(role) ? { _id: role } : { name: role.toLowerCase() })
});

/**
 * GET /api/v1/users
 * Get all users with pagination and filtering
 */
const getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.role) {
    const role = await Role.findOne({ name: req.query.role.toLowerCase() });
    if (!role) {
      return ApiResponse.success(res, { users: [], page, limit, total: 0, totalPages: 0 }, 'Users retrieved successfully');
    }
    filter.role = role._id;
  }
  if (req.query.isActive) {
    filter.isActive = req.query.isActive === 'true';
  }
  if (req.query.search) {
    filter.email = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const users = await User.find(filter)
    .populate('role', 'name displayName')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .select('-passwordHash');

  const total = await User.countDocuments(filter);

  return ApiResponse.success(res, {
    users,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  }, 'Users retrieved successfully');
});

/**
 * GET /api/v1/users/:id
 * Get a single user by ID
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }
  return ApiResponse.success(res, user);
});

/**
 * POST /api/v1/users
 * Create a new user
 */
const createUser = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, phone, role, teamId } = req.body;

  const roleRecord = await resolveRole(role);
  if (!roleRecord) {
    return ApiResponse.badRequest(res, 'A valid role is required');
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return ApiResponse.conflict(res, 'Email already registered');
  }

  const passwordHash = await hashPassword(password);

  const user = await User.create({
    email: email.toLowerCase(),
    passwordHash,
    firstName,
    lastName,
    phone,
    role: roleRecord._id,
    teamId,
    isActive: true,
  });

  return ApiResponse.created(res, {
    id: user._id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
  }, 'User created successfully');
});

/**
 * PUT /api/v1/users/:id
 * Update a user
 */
const updateUser = asyncHandler(async (req, res) => {
  const { email, firstName, lastName, phone, role, isActive } = req.body;

  const target = await User.findById(req.params.id).populate('role');
  if (!target) return ApiResponse.notFound(res);
  const assigned = role ? await resolveRole(role) : target.role;
  if (!assigned) return ApiResponse.badRequest(res, 'Invalid role');
  const roleChanged = !assigned._id.equals(target.role?._id);
  // Keep active Super Admins protected even under concurrent demotions.
  if (target.role?.name === 'super_admin' && (roleChanged || isActive === false)) {
    return ApiResponse.forbidden(res);
  }
  const invalidate = roleChanged || isActive === false;
  const updateData = {
    ...(invalidate && { $inc: { refreshTokenVersion: 1 } }),
    ...(email && { email: email.toLowerCase() }),
    ...(firstName && { firstName }),
    ...(lastName && { lastName }),
    ...(phone !== undefined && { phone }),
    ...(role && { role: assigned.id }),
    ...(isActive !== undefined && { isActive }),
  };

  const user = await User.findOneAndUpdate({ _id: target.id, role: target.role?._id }, updateData, {
    new: true,
    runValidators: true,
  }).select('-passwordHash');

  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }

  if (invalidate) await Session.updateMany({ userId: user.id }, { revoked: true });
  return ApiResponse.success(res, user, 'User updated successfully');
});

/**
 * PATCH /api/v1/users/:id/activate
 * Activate a user
 */
const activateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true }).select('-passwordHash');
  if (!user) {
    return ApiResponse.notFound(res, 'User not found');
  }
  return ApiResponse.success(res, user, 'User activated successfully');
});

/**
 * PATCH /api/v1/users/:id/deactivate
 * Deactivate a user and revoke all sessions
 */
const deactivateUser = (req, res, next) => {
  req.body = { isActive: false };
  return updateUser(req, res, next);
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  activateUser,
  deactivateUser,
};
