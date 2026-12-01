import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import type { MarketplaceStoreState } from '@/lib/admin/marketplaceStore';

const MARKETPLACE_STATE_KEY = 'marketplace_state_v2';
const AUTH_USERS_STATE_KEY = 'auth_users_v2';

function mapPublishStatus(status: string): 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED' {
  const s = String(status || '').toUpperCase();
  if (s === 'REVIEW' || s === 'PUBLISHED' || s === 'UNPUBLISHED' || s === 'ARCHIVED') {
    return s;
  }
  return 'DRAFT';
}

function mapDifficulty(diff: string): 'EASY' | 'EASY_MODERATE' | 'MODERATE' | 'MODERATE_HARD' | 'EXTREME' {
  const d = String(diff || '').toUpperCase();
  if (d.includes('EXTREME')) return 'EXTREME';
  if (d.includes('HARD')) return 'MODERATE_HARD';
  if (d.includes('EASY') && d.includes('MOD')) return 'EASY_MODERATE';
  if (d.includes('EASY')) return 'EASY';
  return 'MODERATE';
}

function mapBookingStatus(status: string): 'DRAFT' | 'PENDING' | 'PAYMENT_PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED' {
  const s = String(status || '').toUpperCase();
  if (s === 'CONFIRMED' || s === 'COMPLETED' || s === 'CANCELLED' || s === 'REFUNDED' || s === 'PAYMENT_PENDING' || s === 'DRAFT') {
    return s;
  }
  return 'PENDING';
}

function mapPaymentStatus(status: string): 'PENDING' | 'CAPTURED' | 'FAILED' | 'REFUNDED' {
  const s = String(status || '').toUpperCase();
  if (s === 'SUCCESS' || s === 'CAPTURED') return 'CAPTURED';
  if (s === 'FAILED') return 'FAILED';
  if (s === 'REFUNDED' || s === 'PARTIALLY_REFUNDED') return 'REFUNDED';
  return 'PENDING';
}

function mapEnquiryStatus(status: string): 'OPEN' | 'PROVIDER_PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'CONVERTED' {
  const s = String(status || '').toUpperCase();
  if (s === 'OPEN' || s === 'PROVIDER_PENDING' || s === 'ACCEPTED' || s === 'REJECTED' || s === 'EXPIRED' || s === 'CONVERTED') {
    return s;
  }
  return 'PROVIDER_PENDING';
}

function mapPayoutStatus(status: string): 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' {
  const s = String(status || '').toUpperCase();
  if (s === 'PROCESSING' || s === 'PAID' || s === 'FAILED') return s;
  return 'PENDING';
}

function mapTicketStatus(status: string): 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CUSTOMER' | 'RESOLVED' | 'CLOSED' {
  const s = String(status || '').toUpperCase();
  if (s === 'IN_PROGRESS' || s === 'WAITING_FOR_CUSTOMER' || s === 'RESOLVED' || s === 'CLOSED') {
    return s;
  }
  return 'OPEN';
}

export async function loadMarketplaceStateFromPg(): Promise<MarketplaceStoreState | null> {
  try {
    const row = await prisma.systemSetting.findUnique({
      where: { key: MARKETPLACE_STATE_KEY },
    });
    if (row && row.value && typeof row.value === 'object') {
      return row.value as unknown as MarketplaceStoreState;
    }
    return null;
  } catch {
    return null;
  }
}

export async function syncMarketplaceRelationalTables(state: MarketplaceStoreState): Promise<void> {
  try {
    // 1. Snapshot full state into SystemSetting for instant hydration
    await prisma.systemSetting.upsert({
      where: { key: MARKETPLACE_STATE_KEY },
      update: {
        group: 'GENERAL',
        value: state as unknown as Prisma.InputJsonValue,
        updatedBy: 'system-sync',
      },
      create: {
        key: MARKETPLACE_STATE_KEY,
        group: 'GENERAL',
        value: state as unknown as Prisma.InputJsonValue,
        updatedBy: 'system-sync',
      },
    });

    await prisma.systemSetting.upsert({
      where: { key: 'platform_settings' },
      update: {
        group: 'MAINTENANCE',
        value: state.settings as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: 'platform_settings',
        group: 'MAINTENANCE',
        value: state.settings as unknown as Prisma.InputJsonValue,
      },
    });

    // 2. Sync AdminUser records
    for (const s of state.staff) {
      await prisma.adminUser.upsert({
        where: { email: s.email },
        update: {
          fullName: s.fullName,
          adminRole: s.adminRole,
          mfaEnabled: s.mfaEnabled,
          isActive: s.active,
        },
        create: {
          id: s.id,
          email: s.email,
          fullName: s.fullName,
          adminRole: s.adminRole,
          permissions: [],
          mfaEnabled: s.mfaEnabled,
          isActive: s.active,
        },
      });
    }

    // 3. Sync Customers -> User + Profile
    for (const c of state.customers) {
      const parts = c.fullName.trim().split(/\s+/);
      const firstName = parts[0] || c.fullName;
      const lastName = parts.slice(1).join(' ') || 'Traveller';
      await prisma.user.upsert({
        where: { email: c.email },
        update: {
          firstName,
          lastName,
          phone: c.phone,
          isVerified: c.status === 'ACTIVE',
        },
        create: {
          id: c.id,
          email: c.email,
          passwordHash: 'seeded-account',
          firstName,
          lastName,
          phone: c.phone,
          role: 'USER',
          isVerified: c.status === 'ACTIVE',
          profile: {
            create: {
              city: c.city,
              country: 'India',
              preferredActivities: [],
            },
          },
        },
      });
    }

    // 4. Sync Providers -> User (role PROVIDER) + Provider
    for (const p of state.providers) {
      const ownerParts = p.ownerName.trim().split(/\s+/);
      const providerUser = await prisma.user.upsert({
        where: { email: p.email },
        update: {
          firstName: ownerParts[0] || p.ownerName,
          lastName: ownerParts.slice(1).join(' ') || 'Host',
          phone: p.phone,
          role: 'PROVIDER',
          isVerified: p.status === 'VERIFIED',
        },
        create: {
          id: `usr-${p.id}`,
          email: p.email,
          passwordHash: 'seeded-provider',
          firstName: ownerParts[0] || p.ownerName,
          lastName: ownerParts.slice(1).join(' ') || 'Host',
          phone: p.phone,
          role: 'PROVIDER',
          isVerified: p.status === 'VERIFIED',
        },
      });

      await prisma.provider.upsert({
        where: { userId: providerUser.id },
        update: {
          businessName: p.businessName,
          category: p.category,
          location: p.location,
          status: p.status,
          phone: p.phone,
          bankAccount: p.bankAccountSummary,
          verified: p.status === 'VERIFIED',
          rating: p.rating,
        },
        create: {
          id: p.id,
          userId: providerUser.id,
          businessName: p.businessName,
          category: p.category,
          location: p.location,
          status: p.status,
          phone: p.phone,
          bankAccount: p.bankAccountSummary,
          verified: p.status === 'VERIFIED',
          rating: p.rating,
        },
      });
    }

    // 5. Sync Destinations
    let defaultDestId = '';
    for (const d of state.destinations) {
      const saved = await prisma.destination.upsert({
        where: { slug: d.slug || d.id },
        update: {
          name: d.name,
          region: d.region || 'India',
          state: d.state || d.region || 'India',
          category: d.category || 'Explore',
          bestSeason: d.bestTime,
          daysRecommend: d.days || '03 Days',
          heroImage: d.heroImage || '/images/destinations/spiti.jpg',
          description: d.description || d.name,
          featured: d.featured,
        },
        create: {
          id: d.id,
          slug: d.slug || d.id,
          name: d.name,
          region: d.region || 'India',
          state: d.state || d.region || 'India',
          category: d.category || 'Explore',
          bestSeason: d.bestTime,
          daysRecommend: d.days || '03 Days',
          heroImage: d.heroImage || '/images/destinations/spiti.jpg',
          description: d.description || d.name,
          featured: d.featured,
        },
      });
      if (!defaultDestId) defaultDestId = saved.id;
    }

    const resolveDestinationId = async (destName: string): Promise<string> => {
      const match = state.destinations.find(
        (d) =>
          d.name.toLowerCase().includes(destName.toLowerCase()) ||
          destName.toLowerCase().includes(d.name.toLowerCase())
      );
      if (match) {
        const existing = await prisma.destination.findUnique({ where: { slug: match.slug || match.id } });
        if (existing) return existing.id;
      }
      if (defaultDestId) return defaultDestId;
      const fallback = await prisma.destination.upsert({
        where: { slug: 'india-general' },
        update: {},
        create: {
          slug: 'india-general',
          name: 'India',
          region: 'India',
          state: 'India',
          category: 'Explore',
          heroImage: '/images/destinations/spiti.jpg',
          description: 'Curated destinations across India.',
        },
      });
      return fallback.id;
    };

    // 6. Sync Activities -> Adventure
    for (const a of state.activities) {
      const destinationId = await resolveDestinationId(a.destination);
      await prisma.adventure.upsert({
        where: { slug: a.slug || a.id },
        update: {
          name: a.name,
          category: a.category,
          difficulty: mapDifficulty(a.difficulty),
          duration: a.duration,
          basePrice: Math.round(a.price),
          capacity: Math.round(a.capacity),
          heroImage: a.image || '/images/adventures/rafting.jpg',
          description: a.description || a.safetyInfo,
          featured: a.featured,
        },
        create: {
          id: a.id,
          slug: a.slug || a.id,
          destinationId,
          name: a.name,
          category: a.category,
          difficulty: mapDifficulty(a.difficulty),
          duration: a.duration,
          basePrice: Math.round(a.price),
          capacity: Math.round(a.capacity),
          heroImage: a.image || '/images/adventures/rafting.jpg',
          description: a.description || a.safetyInfo,
          requirements: [],
          whatToCarry: [],
          whatToWear: [],
          safetyGuidelines: [a.safetyInfo].filter(Boolean),
          featured: a.featured,
        },
      });
    }

    // 7. Sync Hotels -> Stay
    for (const h of state.hotels) {
      const destinationId = await resolveDestinationId(h.destination);
      await prisma.stay.upsert({
        where: { slug: h.slug || h.id },
        update: {
          name: h.name,
          stayType: h.propertyType,
          address: h.location,
          rating: h.rating,
          basePrice: Math.round(h.pricePerNight),
          heroImage: h.image || '/images/stays/spiti-lodge.jpg',
          amenities: h.amenities,
          description: h.description || h.name,
        },
        create: {
          id: h.id,
          slug: h.slug || h.id,
          destinationId,
          name: h.name,
          stayType: h.propertyType,
          address: h.location,
          rating: h.rating,
          basePrice: Math.round(h.pricePerNight),
          heroImage: h.image || '/images/stays/spiti-lodge.jpg',
          amenities: h.amenities,
          description: h.description || h.name,
        },
      });
    }

    // 8. Sync Trip Packages
    for (const pkg of state.packages) {
      const destinationId = await resolveDestinationId(pkg.destination);
      const savedPkg = await prisma.tripPackage.upsert({
        where: { slug: pkg.slug || pkg.id },
        update: {
          name: pkg.name,
          destinationId,
          durationDays: Math.max(1, pkg.itinerary?.length || 4),
          basePrice: Math.round(pkg.price),
          discountPercent: Math.round(pkg.discountPct || 0),
          heroImage: pkg.image || '/images/destinations/spiti.jpg',
          description: pkg.description || pkg.name,
          inclusions: pkg.inclusions,
          exclusions: pkg.exclusions,
          pickupDropInfo: pkg.pickupDrop,
          cancellationPolicy: pkg.cancellationPolicy,
          seoTitle: pkg.seoTitle,
          seoDescription: pkg.seoDescription,
          featured: pkg.featured,
          status: mapPublishStatus(pkg.status),
        },
        create: {
          id: pkg.id,
          slug: pkg.slug || pkg.id,
          destinationId,
          name: pkg.name,
          durationDays: Math.max(1, pkg.itinerary?.length || 4),
          basePrice: Math.round(pkg.price),
          discountPercent: Math.round(pkg.discountPct || 0),
          heroImage: pkg.image || '/images/destinations/spiti.jpg',
          description: pkg.description || pkg.name,
          inclusions: pkg.inclusions,
          exclusions: pkg.exclusions,
          pickupDropInfo: pkg.pickupDrop,
          cancellationPolicy: pkg.cancellationPolicy,
          seoTitle: pkg.seoTitle,
          seoDescription: pkg.seoDescription,
          featured: pkg.featured,
          status: mapPublishStatus(pkg.status),
        },
      });

      await prisma.packageDay.deleteMany({ where: { packageId: savedPkg.id } });
      if (pkg.itinerary?.length) {
        await prisma.packageDay.createMany({
          data: pkg.itinerary.map((d) => ({
            packageId: savedPkg.id,
            dayNumber: d.dayNumber,
            title: d.title,
            summary: d.summary,
            activityIds: [],
          })),
        });
      }
    }

    // 9. Sync Coupons
    for (const c of state.coupons) {
      await prisma.coupon.upsert({
        where: { code: c.code },
        update: {
          discountType: c.discountType,
          discountValue: Math.round(c.discountValue),
          minOrderValue: Math.round(c.minBookingValue),
          maxDiscount: Math.round(c.maxDiscount),
          usageLimit: c.usageLimit,
          timesUsed: c.timesUsed,
          isActive: c.active,
        },
        create: {
          id: c.id,
          code: c.code,
          discountType: c.discountType,
          discountValue: Math.round(c.discountValue),
          minOrderValue: Math.round(c.minBookingValue),
          maxDiscount: Math.round(c.maxDiscount),
          usageLimit: c.usageLimit,
          timesUsed: c.timesUsed,
          isActive: c.active,
        },
      });
    }

    // 10. Sync Commission Rules
    for (const r of state.commissions) {
      await prisma.commissionRule.upsert({
        where: { id: r.id },
        update: {
          scopeType: r.scopeType,
          scopeLabel: r.scopeLabel,
          commissionPct: r.commissionPct,
          convenienceFeePct: r.convenienceFeePct,
          gstOnCommissionPct: r.gstPct,
          isActive: r.active,
        },
        create: {
          id: r.id,
          scopeType: r.scopeType,
          scopeLabel: r.scopeLabel,
          commissionPct: r.commissionPct,
          convenienceFeePct: r.convenienceFeePct,
          gstOnCommissionPct: r.gstPct,
          isActive: r.active,
        },
      });
    }

    // 11. Sync Bookings & Payments
    for (const b of state.bookings) {
      const custUser = await prisma.user.upsert({
        where: { email: b.customerEmail },
        update: {},
        create: {
          email: b.customerEmail,
          passwordHash: 'seeded-customer',
          firstName: b.customerName.split(' ')[0] || b.customerName,
          lastName: b.customerName.split(' ').slice(1).join(' ') || 'Traveller',
          phone: b.customerPhone,
          role: 'USER',
        },
      });

      await prisma.booking.upsert({
        where: { bookingRef: b.bookingRef },
        update: {
          status: mapBookingStatus(b.bookingStatus),
          totalAmount: Math.round(b.totalAmount),
          subtotal: Math.round(b.basePrice),
          serviceFee: Math.round(b.platformFee),
          discountAmount: Math.round(b.discount),
          guestCount: b.quantity,
        },
        create: {
          id: b.id,
          bookingRef: b.bookingRef,
          userId: custUser.id,
          status: mapBookingStatus(b.bookingStatus),
          totalAmount: Math.round(b.totalAmount),
          subtotal: Math.round(b.basePrice),
          serviceFee: Math.round(b.platformFee),
          discountAmount: Math.round(b.discount),
          guestCount: b.quantity,
        },
      });
    }

    for (const pay of state.payments) {
      const linkedBooking = await prisma.booking.findUnique({
        where: { bookingRef: pay.bookingRef },
      });
      if (linkedBooking) {
        await prisma.payment.upsert({
          where: { razorpayOrderId: pay.transactionId },
          update: {
            amount: Math.round(pay.amount),
            status: mapPaymentStatus(pay.status),
            paymentMethod: pay.method,
          },
          create: {
            id: pay.id,
            bookingId: linkedBooking.id,
            razorpayOrderId: pay.transactionId,
            razorpayPaymentId: pay.transactionId,
            amount: Math.round(pay.amount),
            currency: 'INR',
            status: mapPaymentStatus(pay.status),
            paymentMethod: pay.method,
          },
        });
      }
    }

    // 12. Sync Payouts, Enquiries, Media, Support, Notifications, CMS, AuditLogs
    for (const po of state.payouts) {
      await prisma.payout.upsert({
        where: { id: po.id },
        update: {
          providerName: po.providerName,
          grossAmount: Math.round(po.grossAmount),
          commissionFee: Math.round(po.commissionFee),
          refundDeduction: Math.round(po.refundDeduction),
          netPayable: Math.round(po.netPayable),
          transactionRef: po.transactionRef,
          status: mapPayoutStatus(po.status),
          settledAt: po.settledAt ? new Date(po.settledAt) : null,
        },
        create: {
          id: po.id,
          providerId: po.providerId,
          providerName: po.providerName,
          grossAmount: Math.round(po.grossAmount),
          commissionFee: Math.round(po.commissionFee),
          refundDeduction: Math.round(po.refundDeduction),
          netPayable: Math.round(po.netPayable),
          transactionRef: po.transactionRef,
          status: mapPayoutStatus(po.status),
          settledAt: po.settledAt ? new Date(po.settledAt) : null,
        },
      });
    }

    for (const enq of state.enquiries) {
      await prisma.enquiry.upsert({
        where: { enquiryRef: enq.enquiryRef },
        update: {
          providerResponse: enq.providerResponse,
          adminNotes: enq.adminNotes,
          status: mapEnquiryStatus(enq.status),
        },
        create: {
          id: enq.id,
          enquiryRef: enq.enquiryRef,
          customerName: enq.customerName,
          customerEmail: enq.customerEmail,
          customerPhone: enq.customerPhone,
          providerId: enq.providerId,
          serviceType: 'ACTIVITY',
          serviceId: enq.id,
          serviceTitle: enq.serviceTitle,
          destination: enq.destination,
          requestedDate: new Date(enq.requestedDate || Date.now()),
          guests: enq.guests,
          notes: enq.requestedDetails,
          providerResponse: enq.providerResponse,
          adminNotes: enq.adminNotes,
          responseDeadline: new Date(enq.responseDeadline || Date.now()),
          status: mapEnquiryStatus(enq.status),
        },
      });
    }

    for (const m of state.media) {
      await prisma.mediaAsset.upsert({
        where: { id: m.id },
        update: {
          title: m.title,
          url: m.url,
          assetType: m.type,
          category: m.category,
          dimensions: m.dimensions,
        },
        create: {
          id: m.id,
          title: m.title,
          url: m.url,
          assetType: m.type,
          category: m.category,
          dimensions: m.dimensions,
          uploadedBy: 'admin@tripjugaadu.com',
        },
      });
    }

    for (const t of state.support) {
      await prisma.supportTicket.upsert({
        where: { ticketRef: t.ticketRef },
        update: {
          messages: t.messages as unknown as Prisma.InputJsonValue,
          internalNotes: t.internalNotes,
          status: mapTicketStatus(t.status),
        },
        create: {
          id: t.id,
          ticketRef: t.ticketRef,
          customerName: t.customerName,
          customerEmail: t.customerEmail,
          bookingRef: t.bookingRef,
          category: t.category,
          priority: t.priority,
          assignedAdmin: t.assignedAdmin,
          messages: t.messages as unknown as Prisma.InputJsonValue,
          internalNotes: t.internalNotes,
          status: mapTicketStatus(t.status),
        },
      });
    }

    for (const n of state.notifications) {
      await prisma.notificationTemplate.upsert({
        where: { eventKey: n.eventKey },
        update: {
          channel: n.channel,
          subject: n.subject,
          body: n.body,
          isActive: n.active,
        },
        create: {
          id: n.id,
          eventKey: n.eventKey,
          channel: n.channel,
          subject: n.subject,
          body: n.body,
          isActive: n.active,
        },
      });
    }

    for (const page of state.cms.pages) {
      await prisma.cmsPage.upsert({
        where: { slug: page.slug },
        update: {
          title: page.title,
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
          status: mapPublishStatus(page.status),
        },
        create: {
          id: page.id,
          slug: page.slug,
          title: page.title,
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
          status: mapPublishStatus(page.status),
        },
      });
    }

    for (const log of state.auditLogs.slice(0, 50)) {
      await prisma.auditLog.upsert({
        where: { id: log.id },
        update: {},
        create: {
          id: log.id,
          actorId: log.actor,
          actorRole: log.actorRole,
          action: log.action,
          resourceType: log.entity,
          resourceId: log.entityId,
          details: `${log.oldValue || ''} -> ${log.newValue || ''}`.trim(),
        },
      });
    }
  } catch (err) {
    console.error('[PostgreSQL Sync Warning]:', err);
  }
}

export async function loadAuthUsersFromPg(): Promise<unknown[] | null> {
  try {
    const row = await prisma.systemSetting.findUnique({
      where: { key: AUTH_USERS_STATE_KEY },
    });
    if (row && Array.isArray(row.value)) {
      return row.value;
    }
    return null;
  } catch {
    return null;
  }
}

export async function syncAuthUsersToPg(users: Array<{
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'USER' | 'PROVIDER' | 'ADMIN';
  adminRole?: string;
  avatarUrl?: string | null;
  isEmailVerified: boolean;
  profile?: {
    bio?: string;
    city?: string;
    state?: string;
    country?: string;
    emergencyContact?: string;
  };
  preferences?: {
    preferredActivities?: string[];
    travelStyles?: string[];
  };
}>): Promise<void> {
  try {
    await prisma.systemSetting.upsert({
      where: { key: AUTH_USERS_STATE_KEY },
      update: {
        group: 'GENERAL',
        value: users as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: AUTH_USERS_STATE_KEY,
        group: 'GENERAL',
        value: users as unknown as Prisma.InputJsonValue,
      },
    });

    for (const u of users) {
      await prisma.user.upsert({
        where: { email: u.email },
        update: {
          passwordHash: u.passwordHash,
          firstName: u.firstName,
          lastName: u.lastName,
          phone: u.phone,
          role: u.role,
          avatarUrl: u.avatarUrl || null,
          isVerified: u.isEmailVerified,
        },
        create: {
          id: u.id,
          email: u.email,
          passwordHash: u.passwordHash,
          firstName: u.firstName,
          lastName: u.lastName,
          phone: u.phone,
          role: u.role,
          avatarUrl: u.avatarUrl || null,
          isVerified: u.isEmailVerified,
          profile: {
            create: {
              bio: u.profile?.bio,
              city: u.profile?.city,
              state: u.profile?.state,
              country: u.profile?.country || 'India',
              emergencyContact: u.profile?.emergencyContact,
              preferredActivities: u.preferences?.preferredActivities || [],
              travelStyle: u.preferences?.travelStyles?.[0],
            },
          },
        },
      });
    }
  } catch (err) {
    console.error('[PostgreSQL Auth Sync Warning]:', err);
  }
}
