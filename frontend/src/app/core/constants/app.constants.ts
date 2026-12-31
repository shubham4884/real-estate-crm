export const API_CONFIG = {
  BASE_URL: '/api/v1',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH: '/auth/refresh',
      FORGOT_PASSWORD: '/auth/forgot-password',
      RESET_PASSWORD: '/auth/reset-password',
      CHANGE_PASSWORD: '/auth/change-password',
      PROFILE: '/auth/profile',
      ME: '/auth/me'
    },
    USERS: '/users',
    ROLES: '/roles',
    PERMISSIONS: '/permissions',
    LEADS: '/leads',
    CUSTOMERS: '/customers',
    PROPERTIES: '/properties',
    FOLLOW_UPS: '/follow-ups',
    SITE_VISITS: '/site-visits',
    BOOKINGS: '/bookings',
    EMPLOYEES: '/employees',
    TEAMS: '/teams',
    MASTERS: '/masters',
    DASHBOARD: '/dashboard',
    REPORTS: '/reports',
    NOTIFICATIONS: '/notifications',
    AUDIT_LOGS: '/audit-logs'
  }
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'current_user',
  PERMISSIONS: 'user_permissions',
  THEME: 'theme',
  LANGUAGE: 'language'
};

export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  SALES_MANAGER: 'sales_manager',
  SALES_EXECUTIVE: 'sales_executive'
} as const;

export const PERMISSION_ACTIONS = {
  VIEW: 'view',
  CREATE: 'create',
  EDIT: 'edit',
  DELETE: 'delete',
  ASSIGN: 'assign',
  APPROVE: 'approve',
  EXPORT: 'export'
} as const;

export const PERMISSION_MODULES = {
  USERS: 'users',
  ROLES: 'roles',
  MASTERS: 'masters',
  LEADS: 'leads',
  CUSTOMERS: 'customers',
  PROPERTIES: 'properties',
  FOLLOW_UPS: 'follow_ups',
  SITE_VISITS: 'site_visits',
  BOOKINGS: 'bookings',
  EMPLOYEES: 'employees',
  REPORTS: 'reports',
  NOTIFICATIONS: 'notifications',
  AUDIT_LOGS: 'audit_logs'
} as const;

export const LEAD_STATUS = {
  NEW: 'new',
  ASSIGNED: 'assigned',
  CONTACTED: 'contacted',
  QUALIFIED: 'qualified',
  SITE_VISIT: 'site_visit',
  NEGOTIATION: 'negotiation',
  CONVERTED: 'converted',
  LOST: 'lost'
} as const;

export const PROPERTY_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  BOOKED: 'booked',
  SOLD: 'sold'
} as const;

export const BOOKING_STATUS = {
  PENDING_APPROVAL: 'pending_approval',
  APPROVED: 'approved',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled'
} as const;

export const FOLLOW_UP_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled'
} as const;

export const SITE_VISIT_STATUS = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show'
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

export const TOAST_CONFIG = {
  DURATION: 5000,
  POSITION: 'top-right'
};

export const DATE_FORMATS = {
  DISPLAY: 'DD/MM/YYYY',
  DISPLAY_TIME: 'DD/MM/YYYY HH:mm',
  API: 'YYYY-MM-DD',
  API_TIME: 'YYYY-MM-DDTHH:mm:ss'
};
