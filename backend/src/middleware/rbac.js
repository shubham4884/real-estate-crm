const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Builds a permission key from module and action.
 * @param {string} module - Module name (e.g., 'leads')
 * @param {string} action - Action name (e.g., 'view')
 * @returns {string} Permission key (e.g., 'leads:view')
 */
function permissionKey(module, action) {
  return `${module}:${action}`;
}

/**
 * Middleware factory for module-level permission enforcement.
 * Checks that the authenticated user has the required permission(s).
 * @param {string|string[]} modules - Module name(s) or array of module names
 * @param {string|string[]} actions - Action name(s) or array of action names
 * @param {Object} options - Additional options
 * @param {boolean} options.any - If true, user needs ANY one permission (default: must have ALL)
 * @returns {Function} Express middleware
 */
function requirePermission(modules, actions, options = {}) {
  const moduleList = Array.isArray(modules) ? modules : [modules];
  const actionList = Array.isArray(actions) ? actions : [actions];

  const requiredPermissions = moduleList.flatMap(m =>
    actionList.map(a => permissionKey(m, a))
  );

  return (req, res, next) => {
    if (!req.user || !req.user.permissions) {
      return ApiResponse.unauthorized(res, 'Authentication required');
    }

    const userPermissions = new Set(req.user.permissions);

    const hasPermission = options.any
      ? requiredPermissions.some(p => userPermissions.has(p))
      : requiredPermissions.every(p => userPermissions.has(p));

    if (!hasPermission) {
      return ApiResponse.forbidden(res, 'Insufficient permissions');
    }

    next();
  };
}

/**
 * Role-based authorization middleware.
 * @param {string|string[]} roles - Allowed role name(s)
 * @returns {Function} Express middleware
 */
function requireRole(roles) {
  const roleList = Array.isArray(roles) ? roles : [roles];

  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.unauthorized(res, 'Authentication required');
    }

    if (!roleList.includes(req.user.role)) {
      return ApiResponse.forbidden(res, 'Insufficient role permissions');
    }

    next();
  };
}

/**
 * Record-level access helper.
 * Checks whether a user can access a specific record based on team/ownership scopes.
 * @param {Object} user - The authenticated user context
 * @param {Object} record - The record being accessed
 * @param {string} record.teamId - The team owning the record
 * @param {string} record.assignedTo - The executive assigned to the record
 * @param {string} record.createdBy - The user who created the record
 * @returns {Object} { canView, canEdit, canDelete, canAssign }
 */
function checkRecordAccess(user, record = {}) {
  const isSuperAdmin = user.role === 'super_admin';
  const isAdmin = user.role === 'admin';
  const isManager = user.role === 'sales_manager';
  const isExecutive = user.role === 'sales_executive';

  const isOwnTeam = record.teamId && user.teamId && record.teamId.toString() === user.teamId.toString();
  const isOwnRecord = (record.assignedTo && record.assignedTo.toString() === user.userId) ||
    (record.createdBy && record.createdBy.toString() === user.userId);

  const canView = isSuperAdmin || isAdmin || (isManager && isOwnTeam) || isOwnRecord;
  const canEdit = isSuperAdmin || isAdmin || (isManager && isOwnTeam) || isOwnRecord;
  const canDelete = isSuperAdmin || isAdmin;
  const canAssign = isSuperAdmin || isAdmin || (isManager && isOwnTeam);

  return { canView, canEdit, canDelete, canAssign };
}

/**
 * Middleware factory for record-level authorization.
 * Loads the record via a lookup function and enforces access based on action.
 * @param {Function} loadRecord - Async function (req) => Promise<record|null>
 * @param {string} action - 'view' | 'edit' | 'delete' | 'assign'
 * @param {Object} options - Additional options
 * @param {string} options.recordIdParam - Request param name for record ID (default: 'id')
 * @returns {Function} Express middleware
 */
function requireRecordAccess(loadRecord, action, options = {}) {
  const paramName = options.recordIdParam || 'id';

  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      return ApiResponse.unauthorized(res, 'Authentication required');
    }

    const recordId = req.params[paramName];
    const record = await loadRecord(req);

    if (!record) {
      return ApiResponse.notFound(res, 'Resource not found');
    }

    const access = checkRecordAccess(req.user, record);

    const allowed = {
      view: access.canView,
      edit: access.canEdit,
      delete: access.canDelete,
      assign: access.canAssign,
    }[action];

    if (!allowed) {
      return ApiResponse.forbidden(res, 'Insufficient permissions for this record');
    }

    // Attach record to request for downstream use
    req.record = record;
    next();
  });
}

module.exports = {
  permissionKey,
  requirePermission,
  requireRole,
  checkRecordAccess,
  requireRecordAccess,
};
