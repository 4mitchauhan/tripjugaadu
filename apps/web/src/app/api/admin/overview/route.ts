import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin/rbac';
import {
  ensureMarketplaceHydrated,
  getAdminOverviewSnapshot,
} from '@/lib/admin/marketplaceStore';

export async function GET() {
  const gate = await requireAdminApiAccess('VIEW', 'overview');
  if (!gate.ok) return gate.response;

  await ensureMarketplaceHydrated();
  const snapshot = getAdminOverviewSnapshot();
  return NextResponse.json({
    status: 'success',
    admin: {
      fullName: gate.admin.fullName,
      email: gate.admin.email,
      adminRole: gate.admin.adminRole,
    },
    data: snapshot,
  });
}
