import { NextRequest, NextResponse } from 'next/server';
import {
  AdminPermission,
  AdminResource,
  requireAdminApiAccess,
} from '@/lib/admin/rbac';
import {
  appendAuditLog,
  ensureMarketplaceHydrated,
  getMarketplaceStore,
  MarketplaceStoreState,
  persistMarketplaceStoreAsync,
} from '@/lib/admin/marketplaceStore';

const ARRAY_RESOURCE_KEYS = new Set<keyof MarketplaceStoreState>([
  'customers',
  'providers',
  'destinations',
  'activities',
  'hotels',
  'packages',
  'bookings',
  'enquiries',
  'payments',
  'payouts',
  'commissions',
  'coupons',
  'reviews',
  'media',
  'support',
  'notifications',
  'staff',
  'auditLogs',
]);

function mapResourceToKey(resource: string): keyof MarketplaceStoreState | null {
  switch (resource) {
    case 'customers':
    case 'providers':
    case 'destinations':
    case 'activities':
    case 'hotels':
    case 'packages':
    case 'bookings':
    case 'enquiries':
    case 'payments':
    case 'payouts':
    case 'commissions':
    case 'coupons':
    case 'reviews':
    case 'media':
    case 'support':
    case 'notifications':
    case 'cms':
    case 'settings':
      return resource;
    case 'admin-users':
      return 'staff';
    case 'audit-logs':
      return 'auditLogs';
    case 'analytics':
      return 'bookings';
    case 'trip-builder':
      return 'activities';
    default:
      return null;
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const storeKey = mapResourceToKey(resource);
  if (!storeKey) {
    return NextResponse.json({ message: `Unknown admin resource '${resource}'.` }, { status: 404 });
  }

  const gate = await requireAdminApiAccess('VIEW', resource as AdminResource);
  if (!gate.ok) return gate.response;

  await ensureMarketplaceHydrated();
  const store = getMarketplaceStore();

  // Singleton config resources
  if (storeKey === 'cms' || storeKey === 'settings') {
    return NextResponse.json({ status: 'success', data: store[storeKey] });
  }

  // Trip Builder combined inventory view
  if (resource === 'trip-builder') {
    return NextResponse.json({
      status: 'success',
      data: {
        destinations: store.destinations,
        activities: store.activities,
        hotels: store.hotels,
        packages: store.packages,
      },
    });
  }

  const list = [...(store[storeKey] as unknown as Record<string, unknown>[])];
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const statusFilter = (searchParams.get('status') || '').trim().toUpperCase();
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10) || 50));

  let filtered = list;
  if (statusFilter && statusFilter !== 'ALL') {
    filtered = filtered.filter((item) => {
      const s = String(item.status || item.bookingStatus || '').toUpperCase();
      return s === statusFilter;
    });
  }

  if (q) {
    filtered = filtered.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return NextResponse.json({
    status: 'success',
    total,
    page,
    limit,
    data: items,
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const storeKey = mapResourceToKey(resource);
  if (!storeKey || !ARRAY_RESOURCE_KEYS.has(storeKey) || storeKey === 'auditLogs') {
    return NextResponse.json({ message: 'Creation not supported for this resource.' }, { status: 400 });
  }

  const gate = await requireAdminApiAccess('CREATE', resource as AdminResource);
  if (!gate.ok) return gate.response;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid JSON request body.' }, { status: 400 });
    }

    // Server-side validation guards for negative prices/discounts/capacities
    if (typeof body.price === 'number' && body.price < 0) {
      return NextResponse.json({ message: 'Price cannot be negative.' }, { status: 400 });
    }
    if (typeof body.pricePerNight === 'number' && body.pricePerNight < 0) {
      return NextResponse.json({ message: 'Price per night cannot be negative.' }, { status: 400 });
    }
    if (typeof body.discountValue === 'number' && body.discountValue < 0) {
      return NextResponse.json({ message: 'Discount value cannot be negative.' }, { status: 400 });
    }

    await ensureMarketplaceHydrated();
    const store = getMarketplaceStore();
    const collection = store[storeKey] as unknown as Record<string, unknown>[];

    const id =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim()
        : `${resource.slice(0, 4)}-${Date.now()}`;

    const createdItem: Record<string, unknown> = {
      ...body,
      id,
      createdAt: body.createdAt || new Date().toISOString(),
    };

    if (storeKey === 'payouts') {
      const gross = Number(body.grossAmount || 0);
      const comm = Number(body.commissionFee || 0);
      const refund = Number(body.refundDeduction || 0);
      createdItem.netPayable = Math.max(0, gross - comm - refund);
    }

    collection.unshift(createdItem);

    appendAuditLog({
      actor: gate.admin.email,
      actorRole: gate.admin.adminRole || gate.admin.role,
      action: `${resource.toUpperCase()}_CREATED`,
      entity: resource,
      entityId: id,
      newValue: String(body.name || body.title || body.code || body.businessName || id),
    });
    await persistMarketplaceStoreAsync();

    return NextResponse.json(
      { status: 'success', data: createdItem },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ message: 'Failed to create record.' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const storeKey = mapResourceToKey(resource);
  if (!storeKey || storeKey === 'auditLogs') {
    return NextResponse.json({ message: 'Updates not permitted on this resource.' }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Invalid JSON payload.' }, { status: 400 });
    }

    // Determine strictest needed RBAC permission
    let requiredPerm: AdminPermission = 'EDIT';
    if (storeKey === 'settings') {
      requiredPerm = 'MANAGE_SETTINGS';
    } else if (storeKey === 'staff') {
      requiredPerm = 'MANAGE_USERS';
    } else if (storeKey === 'payouts' || storeKey === 'commissions') {
      requiredPerm = 'MANAGE_PAYMENTS';
    } else if (
      body.bookingStatus === 'REFUNDED' ||
      body.paymentStatus === 'REFUNDED' ||
      body.action === 'ISSUE_REFUND'
    ) {
      requiredPerm = 'REFUND';
    } else if (
      body.status === 'VERIFIED' ||
      body.status === 'REJECTED' ||
      body.status === 'APPROVED'
    ) {
      requiredPerm = 'APPROVE';
    } else if (body.status === 'PUBLISHED' || body.status === 'UNPUBLISHED') {
      requiredPerm = 'PUBLISH';
    }

    const gate = await requireAdminApiAccess(requiredPerm, resource as AdminResource);
    if (!gate.ok) return gate.response;

    await ensureMarketplaceHydrated();
    const store = getMarketplaceStore();

    // Singleton settings or CMS update
    if (storeKey === 'cms') {
      const oldSnapshot = JSON.stringify({
        heroTitle: store.cms.heroTitle,
        bannerEnabled: store.cms.announcementBanner.enabled,
      });
      store.cms = { ...store.cms, ...body };
      appendAuditLog({
        actor: gate.admin.email,
        actorRole: gate.admin.adminRole || gate.admin.role,
        action: 'CMS_UPDATED',
        entity: 'cms',
        entityId: 'homepage-cms',
        oldValue: oldSnapshot,
        newValue: JSON.stringify({
          heroTitle: store.cms.heroTitle,
          bannerEnabled: store.cms.announcementBanner.enabled,
        }),
      });
      await persistMarketplaceStoreAsync();
      return NextResponse.json({ status: 'success', data: store.cms });
    }

    if (storeKey === 'settings') {
      const oldPct = store.settings.payments.platformCommissionPct;
      const oldMaint = store.settings.maintenance.maintenanceMode;
      store.settings = {
        general: { ...store.settings.general, ...(body.general || {}) },
        booking: { ...store.settings.booking, ...(body.booking || {}) },
        payments: { ...store.settings.payments, ...(body.payments || {}) },
        notifications: { ...store.settings.notifications, ...(body.notifications || {}) },
        seo: { ...store.settings.seo, ...(body.seo || {}) },
        maintenance: { ...store.settings.maintenance, ...(body.maintenance || {}) },
      };
      appendAuditLog({
        actor: gate.admin.email,
        actorRole: gate.admin.adminRole || gate.admin.role,
        action: 'SYSTEM_SETTINGS_UPDATED',
        entity: 'settings',
        entityId: 'global-settings',
        oldValue: `commission=${oldPct}%, maintenance=${oldMaint}`,
        newValue: `commission=${store.settings.payments.platformCommissionPct}%, maintenance=${store.settings.maintenance.maintenanceMode}`,
      });
      await persistMarketplaceStoreAsync();
      return NextResponse.json({ status: 'success', data: store.settings });
    }

    // Bulk operation support
    if (Array.isArray(body.ids) && body.updates && typeof body.updates === 'object') {
      const collection = store[storeKey] as unknown as Record<string, unknown>[];
      const idSet = new Set(body.ids.map(String));
      let updatedCount = 0;

      collection.forEach((item, idx) => {
        if (idSet.has(String(item.id))) {
          collection[idx] = { ...item, ...body.updates };
          updatedCount += 1;
        }
      });

      appendAuditLog({
        actor: gate.admin.email,
        actorRole: gate.admin.adminRole || gate.admin.role,
        action: `${resource.toUpperCase()}_BULK_UPDATE`,
        entity: resource,
        entityId: `${updatedCount} items`,
        newValue: JSON.stringify(body.updates),
      });
      await persistMarketplaceStoreAsync();

      return NextResponse.json({ status: 'success', updatedCount });
    }

    // Single record update
    const targetId = String(body.id || '');
    if (!targetId) {
      return NextResponse.json({ message: 'Record id is required for PATCH.' }, { status: 400 });
    }

    const collection = store[storeKey] as unknown as Record<string, unknown>[];
    const index = collection.findIndex((item) => String(item.id) === targetId);
    if (index === -1) {
      return NextResponse.json({ message: 'Record not found.' }, { status: 404 });
    }

    const previous = collection[index];
    const { id: _ignored, ...updates } = body;
    void _ignored;

    const updated: Record<string, unknown> = { ...previous, ...updates };

    // Booking lifecycle timeline append + refund calculation
    if (storeKey === 'bookings' && updates.bookingStatus && updates.bookingStatus !== previous.bookingStatus) {
      const prevTimeline = Array.isArray(previous.timeline) ? previous.timeline : [];
      updated.timeline = [
        ...prevTimeline,
        {
          timestamp: new Date().toISOString(),
          label: `Status changed: ${previous.bookingStatus} → ${updates.bookingStatus}`,
          actor: gate.admin.email,
        },
      ];
    }

    // Recompute provider payout Net Payable cleanly on backend
    if (storeKey === 'payouts') {
      const gross = Number(updated.grossAmount || 0);
      const comm = Number(updated.commissionFee || 0);
      const refund = Number(updated.refundDeduction || 0);
      updated.netPayable = Math.max(0, gross - comm - refund);
      if (updates.status === 'PAID' && !updated.settledAt) {
        updated.settledAt = new Date().toISOString();
      }
    }

    // Capture meaningful old vs new diff for audit log
    const diffFields: string[] = [];
    const oldParts: string[] = [];
    const newParts: string[] = [];
    Object.keys(updates).forEach((k) => {
      if (k !== 'timeline' && JSON.stringify(previous[k]) !== JSON.stringify(updated[k])) {
        diffFields.push(k);
        oldParts.push(`${k}=${String(previous[k])}`);
        newParts.push(`${k}=${String(updated[k])}`);
      }
    });

    collection[index] = updated;
    appendAuditLog({
      actor: gate.admin.email,
      actorRole: gate.admin.adminRole || gate.admin.role,
      action: `${resource.toUpperCase()}_UPDATED`,
      entity: resource,
      entityId: targetId,
      oldValue: oldParts.join(', ') || undefined,
      newValue: newParts.join(', ') || undefined,
    });
    await persistMarketplaceStoreAsync();

    return NextResponse.json({ status: 'success', data: updated });
  } catch {
    return NextResponse.json({ message: 'Failed to update record.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const storeKey = mapResourceToKey(resource);
  if (!storeKey || !ARRAY_RESOURCE_KEYS.has(storeKey) || storeKey === 'auditLogs') {
    return NextResponse.json({ message: 'Deletion not supported for this resource.' }, { status: 400 });
  }

  const gate = await requireAdminApiAccess('DELETE', resource as AdminResource);
  if (!gate.ok) return gate.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ message: 'Query param ?id= is required.' }, { status: 400 });
  }

  await ensureMarketplaceHydrated();
  const store = getMarketplaceStore();
  const collection = store[storeKey] as unknown as Record<string, unknown>[];
  const idx = collection.findIndex((item) => String(item.id) === id);
  if (idx === -1) {
    return NextResponse.json({ message: 'Record not found.' }, { status: 404 });
  }

  const removed = collection[idx];
  collection.splice(idx, 1);

  appendAuditLog({
    actor: gate.admin.email,
    actorRole: gate.admin.adminRole || gate.admin.role,
    action: `${resource.toUpperCase()}_DELETED`,
    entity: resource,
    entityId: id,
    oldValue: String(removed.name || removed.title || removed.code || removed.businessName || id),
  });
  await persistMarketplaceStoreAsync();

  return NextResponse.json({ status: 'success', deletedId: id });
}
