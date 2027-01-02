const mongoose = require('mongoose');
const config = require('../src/config');
const { Permission } = require('../src/models/permission.model');
const { Role } = require('../src/models/role.model');
const { User } = require('../src/models/user.model');
const { hashPassword } = require('../src/utils/password');
const logger = require('../src/utils/logger');

const seed = async () => {
  try {
    const uri = config.mongodb.uri;
    if (process.env.NODE_ENV !== 'development' || process.env.SEED_DEV_ACCOUNTS !== 'true' ||
        !/^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/crm_demo(_[a-f0-9]{32})?$/.test(uri)) {
      throw new Error('Local demo opt-in required');
    }
    const accounts = [
      ['super_admin', 'SUPER_ADMIN', 'Super', 'Admin'],
      ['admin', 'ADMIN', 'Admin', 'User'],
      ['sales_manager', 'MANAGER', 'Sales', 'Manager'],
      ['sales_executive', 'EXECUTIVE', 'Sales', 'Executive'],
    ].map(([role, key, firstName, lastName]) => ({
      role, firstName, lastName,
      email: process.env['SEED_' + key + '_EMAIL']?.trim().toLowerCase(),
      password: process.env['SEED_' + key + '_PASSWORD']
    }));
    if (new Set(accounts.map(a => a.email)).size !== 4 ||
        accounts.some(a => !a.email || !require('validator').isEmail(a.email) ||
          !a.password || a.password.trim().length < 12 || Buffer.byteLength(a.password) > 72)) {
      throw new Error('Invalid credentials');
    }
    await mongoose.connect(uri, { directConnection: true, serverSelectionTimeoutMS: 5000 });
    for (const account of accounts) {
      const user = await User.findOne({ email: account.email }).populate('role').select('+passwordHash');
      if (user && (!user.isActive || user.role?.name !== account.role ||
          !await require('../src/utils/password').comparePassword(account.password, user.passwordHash))) {
        throw new Error('Account conflict');
      }
    }

    // Define default permissions
    const defaultPermissions = [
      { module: 'users', action: 'view', description: 'View users' },
      { module: 'users', action: 'create', description: 'Create users' },
      { module: 'users', action: 'edit', description: 'Edit users' },
      { module: 'users', action: 'delete', description: 'Delete users' },
      { module: 'users', action: 'assign', description: 'Assign users' },
      { module: 'roles', action: 'view', description: 'View roles' },
      { module: 'roles', action: 'create', description: 'Create roles' },
      { module: 'roles', action: 'edit', description: 'Edit roles' },
      { module: 'roles', action: 'delete', description: 'Delete roles' },
      { module: 'masters', action: 'view', description: 'View master data' },
      { module: 'masters', action: 'create', description: 'Create master data' },
      { module: 'masters', action: 'edit', description: 'Edit master data' },
      { module: 'masters', action: 'delete', description: 'Delete master data' },
      { module: 'leads', action: 'view', description: 'View leads' },
      { module: 'leads', action: 'create', description: 'Create leads' },
      { module: 'leads', action: 'edit', description: 'Edit leads' },
      { module: 'leads', action: 'delete', description: 'Delete leads' },
      { module: 'leads', action: 'assign', description: 'Assign leads' },
      { module: 'customers', action: 'view', description: 'View customers' },
      { module: 'customers', action: 'create', description: 'Create customers' },
      { module: 'customers', action: 'edit', description: 'Edit customers' },
      { module: 'customers', action: 'delete', description: 'Delete customers' },
      { module: 'properties', action: 'view', description: 'View properties' },
      { module: 'properties', action: 'create', description: 'Create properties' },
      { module: 'properties', action: 'edit', description: 'Edit properties' },
      { module: 'properties', action: 'delete', description: 'Delete properties' },
      { module: 'follow_ups', action: 'view', description: 'View follow-ups' },
      { module: 'follow_ups', action: 'create', description: 'Create follow-ups' },
      { module: 'follow_ups', action: 'edit', description: 'Edit follow-ups' },
      { module: 'follow_ups', action: 'delete', description: 'Delete follow-ups' },
      { module: 'site_visits', action: 'view', description: 'View site visits' },
      { module: 'site_visits', action: 'create', description: 'Create site visits' },
      { module: 'site_visits', action: 'edit', description: 'Edit site visits' },
      { module: 'site_visits', action: 'delete', description: 'Delete site visits' },
      { module: 'bookings', action: 'view', description: 'View bookings' },
      { module: 'bookings', action: 'create', description: 'Create bookings' },
      { module: 'bookings', action: 'edit', description: 'Edit bookings' },
      { module: 'bookings', action: 'delete', description: 'Delete bookings' },
      { module: 'bookings', action: 'approve', description: 'Approve bookings' },
      { module: 'employees', action: 'view', description: 'View employees' },
      { module: 'employees', action: 'create', description: 'Create employees' },
      { module: 'employees', action: 'edit', description: 'Edit employees' },
      { module: 'employees', action: 'delete', description: 'Delete employees' },
      { module: 'reports', action: 'view', description: 'View reports' },
      { module: 'reports', action: 'export', description: 'Export reports' },
      { module: 'notifications', action: 'view', description: 'View notifications' },
      { module: 'audit_logs', action: 'view', description: 'View audit logs' },
    ];

    // Ensure permissions exist (idempotent upserts)
    for (const p of defaultPermissions) {
      await Permission.findOneAndUpdate({ module: p.module, action: p.action }, p, { upsert: true, new: true });
    }
    const allPermissions = await Permission.find({});
    logger.info(`Ensured ${allPermissions.length} permissions`);

    const permissionMap = {};
    allPermissions.forEach(p => {
      permissionMap[`${p.module}:${p.action}`] = p._id;
    });

    // Define default roles
    const defaultRoles = [
      {
        name: 'super_admin',
        displayName: 'Super Admin',
        description: 'Complete system access',
        permissions: allPermissions.map(p => p._id),
        isSystemRole: true,
        isActive: true,
      },
      {
        name: 'admin',
        displayName: 'Admin',
        description: 'Manage business modules, employees, properties, and configurations',
        permissions: allPermissions.filter(p => !['users', 'roles'].includes(p.module)).map(p => p._id),
        isSystemRole: true,
        isActive: true,
      },
      {
        name: 'sales_manager',
        displayName: 'Sales Manager',
        description: 'Manage sales teams, assign leads, monitor performance, approve bookings',
        permissions: [
          permissionMap['leads:view'],
          permissionMap['leads:create'],
          permissionMap['leads:edit'],
          permissionMap['leads:assign'],
          permissionMap['customers:view'],
          permissionMap['customers:create'],
          permissionMap['customers:edit'],
          permissionMap['properties:view'],
          permissionMap['follow_ups:view'],
          permissionMap['follow_ups:create'],
          permissionMap['follow_ups:edit'],
          permissionMap['site_visits:view'],
          permissionMap['site_visits:create'],
          permissionMap['site_visits:edit'],
          permissionMap['bookings:view'],
          permissionMap['bookings:create'],
          permissionMap['bookings:edit'],
          permissionMap['bookings:approve'],
          permissionMap['reports:view'],
          permissionMap['reports:export'],
          permissionMap['notifications:view'],
        ],
        isSystemRole: true,
        isActive: true,
      },
      {
        name: 'sales_executive',
        displayName: 'Sales Executive',
        description: 'Manage assigned leads, customer interactions, follow-ups, site visits, and bookings',
        permissions: [
          permissionMap['leads:view'],
          permissionMap['leads:create'],
          permissionMap['leads:edit'],
          permissionMap['customers:view'],
          permissionMap['customers:create'],
          permissionMap['customers:edit'],
          permissionMap['properties:view'],
          permissionMap['follow_ups:view'],
          permissionMap['follow_ups:create'],
          permissionMap['follow_ups:edit'],
          permissionMap['site_visits:view'],
          permissionMap['site_visits:create'],
          permissionMap['site_visits:edit'],
          permissionMap['bookings:view'],
          permissionMap['bookings:create'],
          permissionMap['bookings:edit'],
          permissionMap['reports:view'],
          permissionMap['notifications:view'],
        ],
        isSystemRole: true,
        isActive: true,
      },
    ];

    // Create roles
    for (const roleData of defaultRoles) {
      await Role.findOneAndUpdate(
        { name: roleData.name },
        { $setOnInsert: roleData },
        { upsert: true, new: true }
      );
    }
    logger.info(`Created ${defaultRoles.length} roles`);

    for (const { role, password, ...fields } of accounts) {
      const target = await Role.findOne({ name: role, isActive: true });
      if (!target) throw new Error('Inactive role');
      if (!await User.exists({ email: fields.email })) {
        await User.create({ ...fields, role: target._id, passwordHash: await hashPassword(password) });
      }
    }
    logger.info('Demo accounts verified');
  } catch {
    logger.error('Demo seed refused or failed. Check local opt-in, credentials and existing account roles.');
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
