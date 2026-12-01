'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BadgePercent,
  BedDouble,
  Building2,
  CalendarCheck,
  Check,
  Coins,
  MapPin,
  MessageSquare,
  Mountain,
  Package,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import {
  AdminStatusBadge,
  AdminToastBanner,
  AdminTrendChart,
} from '@/components/admin/AdminPrimitives';
import { fetchOverviewApi, patchEntityApi } from '@/lib/admin/adminClientApi';

interface OverviewResponse {
  admin: { fullName: string; email: string; adminRole: string };
  data: {
    kpis: Record<string, number>;
    charts: {
      monthlyTrend: { label: string; revenue: number; bookings: number; registrations: number }[];
      revenueByDestination: { destination: string; revenue: number; bookings: number }[];
      providerPerformance: { name: string; revenue: number; rating: number; status: string }[];
    };
    queues: {
      recentBookings: any[];
      recentEnquiries: any[];
      pendingProviders: any[];
      pendingHotels: any[];
      recentPayments: any[];
      recentReviews: any[];
    };
  };
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<OverviewResponse['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    const res = await fetchOverviewApi<OverviewResponse['data']>();
    setLoading(false);
    if (res.ok && res.data) {
      setOverview(res.data);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleQuickApproveProvider = async (id: string, approve: boolean) => {
    const res = await patchEntityApi('providers', {
      id,
      status: approve ? 'VERIFIED' : 'REJECTED',
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Action blocked by RBAC.' });
      return;
    }
    setToast({
      type: 'success',
      text: `Provider ${approve ? 'verified & activated' : 'rejected'} — audit log recorded.`,
    });
    loadOverview();
  };

  const handleQuickApproveHotel = async (id: string, approve: boolean) => {
    const res = await patchEntityApi('hotels', {
      id,
      status: approve ? 'PUBLISHED' : 'REJECTED',
      verified: approve,
      inTripBuilder: approve,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Action blocked by RBAC.' });
      return;
    }
    setToast({
      type: 'success',
      text: approve ? 'Hotel published to live catalog & Trip Builder.' : 'Listing rejected.',
    });
    loadOverview();
  };

  const kpis = overview?.kpis || {};

  return (
    <AdminShell
      title="Marketplace Control Center"
      subtitle="Live operational metrics, approval queues, revenue performance, and quick publishing controls."
      resource="overview"
      actions={
        <button
          type="button"
          onClick={loadOverview}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Live Data</span>
        </button>
      }
    >
      {/* Quick Operations Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {[
          { href: '/admin/destinations?new=1', label: 'Add Destination', icon: MapPin },
          { href: '/admin/activities?new=1', label: 'Add Activity', icon: Mountain },
          { href: '/admin/packages?new=1', label: 'Add Package', icon: Package },
          { href: '/admin/hotels?new=1', label: 'Add Hotel', icon: BedDouble },
          { href: '/admin/providers?new=1', label: 'Add Provider', icon: Building2 },
          { href: '/admin/coupons?new=1', label: 'Create Coupon', icon: BadgePercent },
          { href: '/admin/cms', label: 'Edit Banner', icon: Coins },
        ].map((qa) => {
          const IconComp = qa.icon;
          return (
            <Link
              key={qa.label}
              href={qa.href}
              className="p-3 rounded-xl border border-white/10 bg-[#071B3A]/50 hover:border-[#00AEEF]/45 hover:bg-[#071B3A]/85 flex items-center gap-2 text-xs font-semibold text-[#E2E8F0] hover:text-white transition-all"
            >
              <IconComp size={14} className="text-[#38BDF8] shrink-0" />
              <span className="truncate">{qa.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        {[
          { label: 'Gross Revenue', value: `₹${(kpis.grossRevenue || 0).toLocaleString('en-IN')}`, sub: `Comm: ₹${(kpis.platformCommission || 0).toLocaleString('en-IN')}`, accent: 'text-[#38BDF8]' },
          { label: 'Total Bookings', value: String(kpis.totalBookings || 0), sub: `${kpis.confirmedBookings || 0} confirmed · ${kpis.pendingBookings || 0} pending`, accent: 'text-white' },
          { label: 'Customers', value: String(kpis.totalCustomers || 0), sub: `+${kpis.newCustomersThisMonth || 0} recent`, accent: 'text-white' },
          { label: 'Providers', value: String(kpis.totalProviders || 0), sub: `${kpis.pendingProviders || 0} awaiting KYC`, accent: kpis.pendingProviders ? 'text-amber-300' : 'text-emerald-300' },
          { label: 'Open Enquiries', value: String(kpis.pendingEnquiries || 0), sub: `${kpis.totalEnquiries || 0} total`, accent: 'text-white' },
          { label: 'Payouts / Refunds', value: `₹${(kpis.providerPayoutsPending || 0).toLocaleString('en-IN')}`, sub: `Refunded ₹${(kpis.refundsTotal || 0).toLocaleString('en-IN')}`, accent: 'text-emerald-300' },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-4 space-y-1.5"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#94A3B8] block">
              {card.label}
            </span>
            <span className={`text-xl font-bold tabular-nums block ${card.accent}`}>
              {card.value}
            </span>
            <span className="text-[11px] text-[#CBD5E1]/80 block truncate">{card.sub}</span>
          </div>
        ))}
      </div>

      {/* Charts & Pending Queues Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Monthly Revenue & Booking Trends */}
        <section className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-bold text-white normal-case tracking-normal"
              >
                Revenue &amp; Booking Velocity
              </h2>
              <p className="text-xs text-[#94A3B8]">
                6-month marketplace gross merchandise volume trend
              </p>
            </div>
            <Link href="/admin/analytics" className="text-xs font-semibold text-[#38BDF8] hover:underline">
              Full Analytics →
            </Link>
          </div>
          {overview?.charts?.monthlyTrend && (
            <AdminTrendChart data={overview.charts.monthlyTrend} />
          )}
        </section>

        {/* Action Required Approval Queues */}
        <section className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
            >
              <AlertTriangle size={16} className="text-amber-300" />
              <span>Pending Approvals</span>
            </h2>
            <span className="text-xs text-[#94A3B8]">
              {(kpis.pendingProviders || 0) + (kpis.pendingHotels || 0)} queued
            </span>
          </div>

          <div className="space-y-3">
            {overview?.queues?.pendingProviders?.map((prov) => (
              <div
                key={prov.id}
                className="p-3.5 rounded-xl bg-[#010611]/75 border border-amber-500/25 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Provider KYC
                  </span>
                  <p className="text-xs font-semibold text-white truncate">{prov.businessName}</p>
                  <span className="text-[11px] text-[#94A3B8] block truncate">{prov.location}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleQuickApproveProvider(prov.id, true)}
                    title="Approve Provider"
                    className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <Check size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickApproveProvider(prov.id, false)}
                    title="Reject Provider"
                    className="p-2 rounded-lg bg-red-500/15 border border-red-400/35 text-red-300 hover:bg-red-500/25"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            ))}

            {overview?.queues?.pendingHotels?.map((hotel) => (
              <div
                key={hotel.id}
                className="p-3.5 rounded-xl bg-[#010611]/75 border border-[#00AEEF]/25 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    Property Submission
                  </span>
                  <p className="text-xs font-semibold text-white truncate">{hotel.name}</p>
                  <span className="text-[11px] text-[#94A3B8] block truncate">
                    {hotel.location} · ₹{hotel.pricePerNight.toLocaleString('en-IN')}/night
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleQuickApproveHotel(hotel.id, true)}
                    title="Publish Property"
                    className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <Check size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickApproveHotel(hotel.id, false)}
                    title="Reject Property"
                    className="p-2 rounded-lg bg-red-500/15 border border-red-400/35 text-red-300 hover:bg-red-500/25"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            ))}

            {!overview?.queues?.pendingProviders?.length && !overview?.queues?.pendingHotels?.length && (
              <p className="text-xs text-[#94A3B8] py-4 text-center">
                All partner KYC &amp; property submissions are reviewed.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Recent Bookings & Destination Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
            >
              <CalendarCheck size={16} className="text-[#00AEEF]" />
              <span>Recent Bookings</span>
            </h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-[#38BDF8] inline-flex items-center gap-1">
              <span>All bookings</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-white/8">
            {overview?.queues?.recentBookings?.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#38BDF8]">{b.bookingRef}</span>
                    <AdminStatusBadge status={b.bookingStatus} />
                  </div>
                  <p className="text-white font-medium mt-1 truncate">{b.serviceTitle}</p>
                  <span className="text-[#94A3B8]">
                    {b.customerName} · {b.destination} · {b.date}
                  </span>
                </div>
                <span className="font-bold text-white tabular-nums shrink-0">
                  ₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
            >
              <MessageSquare size={16} className="text-[#00AEEF]" />
              <span>Enquiries &amp; Moderation</span>
            </h2>
            <Link href="/admin/enquiries" className="text-xs font-semibold text-[#38BDF8]">
              Open Queue →
            </Link>
          </div>

          <div className="space-y-3">
            {overview?.queues?.recentEnquiries?.map((enq) => (
              <div key={enq.id} className="p-3.5 rounded-xl bg-[#010611]/70 border border-white/10 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-white">{enq.enquiryRef}</span>
                  <AdminStatusBadge status={enq.status} />
                </div>
                <p className="text-[#CBD5E1] mt-1 font-medium truncate">{enq.serviceTitle}</p>
                <span className="text-[#94A3B8] text-[11px] block mt-0.5">
                  {enq.customerName} ({enq.guests} guests) → {enq.providerName}
                </span>
              </div>
            ))}

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-[#94A3B8] flex items-center gap-1.5">
                <Users size={13} className="text-[#00AEEF]" />
                <span>{kpis.pendingReviews || 0} reviews awaiting moderation</span>
              </span>
              <Link href="/admin/reviews" className="text-[#38BDF8] font-semibold hover:underline">
                Review Queue →
              </Link>
            </div>
          </div>
        </section>
      </div>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
