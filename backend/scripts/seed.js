const mongoose = require('mongoose');
const config = require('./src/config');
const { Permission } = require('./src/models/permission.model');
const { Role } = require('./src/models/role.model');
const { User } = require('./src/models/user.model');
const { hashPassword } = require('./src/utils/password');
const logger = require('./src/utils/logger');

const seed = async () => {
  try {
    await mongoose.connect(config.mongodb.uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });

    logger.info('MongoDB connected for seeding');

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

    // Create permissions
    const createdPermissions = await Permission.insertMany(defaultPermissions, { ordered: false });
    logger.info(`Created ${createdPermissions.length} permissions`);

    const permissionMap = {};
    createdPermissions.forEach(p => {
      permissionMap[`${p.module}:${p.action}`] = p._id;
    });

    // Define default roles
    const defaultRoles = [
      {
        name: 'super_admin',
        displayName: 'Super Admin',
        description: 'Complete system access',
        permissions: createdPermissions.map(p => p._id),
        isSystemRole: true,
        isActive: true,
      },
      {
        name: 'admin',
        displayName: 'Admin',
        description: 'Manage business modules, employees, properties, and configurations',
        permissions: createdPermissions.map(p => p._id),
        isSystemRole: true,
        isActive: true,
      },
      {
        name: 'sales_manager',
        displayName: 'Sales Manager',
        description: 'Manage sales teams, assign leads, monitor performance, approve bookings',
        permissions: [
          permissionMap['users:view'],
          permissionMap['roles:view'],
          permissionMap['masters:view'],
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
          permissionMap['employees:view'],
          permissionMap['employees:create'],
          permissionMap['employees:edit'],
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
        roleData,
        { upsert: true, new: true }
      );
    }
    logger.info(`Created ${defaultRoles.length} roles`);

    // Create Super Admin user if not exists
    const superAdminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@realestate.com';
    const existingAdmin = await User.findOne({ email: superAdminEmail });
    if (!existingAdmin) {
      const superAdminRole = await Role.findOne({ name: 'super_admin' });
      const passwordHash = await hashPassword(process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!');

      await User.create({
        email: superAdminEmail,
        passwordHash,
        firstName: 'Super',
        lastName: 'Admin',
        role: superAdminRole._id,
        isActive: true,
      });
      logger.info(`Created Super Admin user: ${superAdminEmail}`);
    } else {
      logger.info(`Super Admin user already exists: ${superAdminEmail}`);
    }

    logger.info('Seed completed successfully');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    logger.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seed();
