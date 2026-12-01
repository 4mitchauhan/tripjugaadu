import { AdminRole, PublicUser } from '@/lib/auth/types';

export type AdminPermission =
  | 'VIEW'
  | 'CREATE'
  | 'EDIT'
  | 'DELETE'
  | 'APPROVE'
  | 'PUBLISH'
  | 'REFUND'
  | 'MANAGE_PAYMENTS'
  | 'MANAGE_USERS'
  | 'MANAGE_SETTINGS';

export type AdminResource =
  | 'overview'
  | 'customers'
  | 'providers'
  | 'destinations'
  | 'activities'
  | 'hotels'
  | 'packages'
  | 'trip-builder'
  | 'bookings'
  | 'enquiries'
  | 'payments'
  | 'payouts'
  | 'commissions'
  | 'coupons'
  | 'reviews'
  | 'cms'
  | 'media'
  | 'support'
  | 'notifications'
  | 'analytics'
  | 'admin-users'
  | 'audit-logs'
  | 'settings';

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: [
    'VIEW',
    'CREATE',
    'EDIT',
    'DELETE',
    'APPROVE',
    'PUBLISH',
    'REFUND',
    'MANAGE_PAYMENTS',
    'MANAGE_USERS',
    'MANAGE_SETTINGS',
  ],
  OPERATIONS_ADMIN: ['VIEW', 'CREATE', 'EDIT', 'APPROVE', 'PUBLISH'],
  CONTENT_ADMIN: ['VIEW', 'CREATE', 'EDIT', 'PUBLISH', 'DELETE'],
  FINANCE_ADMIN: ['VIEW', 'EDIT', 'REFUND', 'MANAGE_PAYMENTS'],
  SUPPORT_ADMIN: ['VIEW', 'EDIT'],
};

const RESOURCE_DOMAIN_ACCESS: Record<AdminRole, AdminResource[]> = {
  SUPER_ADMIN: [
    'overview',
    'customers',
    'providers',
    'destinations',
    'activities',
    'hotels',
    'packages',
    'trip-builder',
    'bookings',
    'enquiries',
    'payments',
    'payouts',
    'commissions',
    'coupons',
    'reviews',
    'cms',
    'media',
    'support',
    'notifications',
    'analytics',
    'admin-users',
    'audit-logs',
    'settings',
  ],
  OPERATIONS_ADMIN: [
    'overview',
    'bookings',
    'enquiries',
    'customers',
    'providers',
    'destinations',
    'activities',
    'hotels',
    'packages',
    'trip-builder',
    'reviews',
    'support',
    'analytics',
  ],
  CONTENT_ADMIN: [
    'overview',
    'destinations',
    'activities',
    'hotels',
    'packages',
    'trip-builder',
    'reviews',
    'cms',
    'media',
  ],
  FINANCE_ADMIN: [
    'overview',
    'bookings',
    'payments',
    'payouts',
    'commissions',
    'coupons',
    'analytics',
  ],
  SUPPORT_ADMIN: [
    'overview',
    'customers',
    'bookings',
    'enquiries',
    'reviews',
    'support',
    'notifications',
  ],
};

export function hasAdminPermission(
  user: PublicUser | null | undefined,
  permission: AdminPermission,
  resource?: AdminResource
): boolean {
  if (!user || user.role !== 'ADMIN' || !user.adminRole) {
    return false;
  }
  const rolePerms = ADMIN_ROLE_PERMISSIONS[user.adminRole] || [];
  if (!rolePerms.includes(permission)) {
    return false;
  }
  if (resource) {
    const allowedResources = RESOURCE_DOMAIN_ACCESS[user.adminRole] || [];
    if (!allowedResources.includes(resource)) {
      return false;
    }
  }
  return true;
}
