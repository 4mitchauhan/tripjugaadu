import { NextResponse } from 'next/server';
import { getAuthenticatedSessionUser } from '@/lib/auth/cookies';
import { PublicUser } from '@/lib/auth/types';
import {
  ADMIN_ROLE_PERMISSIONS,
  AdminPermission,
  AdminResource,
  hasAdminPermission,
} from './permissions';

export { ADMIN_ROLE_PERMISSIONS, hasAdminPermission };
export type { AdminPermission, AdminResource };

export async function requireAdminApiAccess(
  permission: AdminPermission,
  resource?: AdminResource
): Promise<
  | { ok: true; admin: PublicUser }
  | { ok: false; response: NextResponse }
> {
  const user = await getAuthenticatedSessionUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { code: 'UNAUTHORIZED', message: 'Admin authentication required.' },
        { status: 401 }
      ),
    };
  }

  if (user.role !== 'ADMIN' || !user.adminRole) {
    return {
      ok: false,
      response: NextResponse.json(
        { code: 'FORBIDDEN', message: 'Administrator role required.' },
        { status: 403 }
      ),
    };
  }

  if (!hasAdminPermission(user, permission, resource)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          code: 'INSUFFICIENT_PERMISSION',
          message: `Role ${user.adminRole} lacks ${permission} access on ${resource || 'this module'}.`,
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, admin: user };
}
