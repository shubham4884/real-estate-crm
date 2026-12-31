const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  module: {
    type: String,
    required: true,
    enum: [
      'users',
      'roles',
      'masters',
      'leads',
      'customers',
      'properties',
      'follow_ups',
      'site_visits',
      'bookings',
      'employees',
      'reports',
      'notifications',
      'audit_logs'
    ],
    lowercase: true,
    trim: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['view', 'create', 'edit', 'delete', 'assign', 'approve', 'export'],
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Compound unique index on module + action
permissionSchema.index({ module: 1, action: 1 }, { unique: true });

const Permission = mongoose.model('Permission', permissionSchema);

module.exports = { Permission, permissionSchema };