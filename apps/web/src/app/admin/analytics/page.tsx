'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, Download, TrendingUp } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminTrendChart } from '@/components/admin/AdminPrimitives';
import { exportRowsToCsv, fetchOverviewApi, listEntitiesApi } from '@/lib/admin/adminClientApi';
import { AdminBooking, AdminCustomer, AdminProvider } from '@/lib/admin/types';

interface OverviewAnalytics {
  metrics: {
    totalBookings: number;
    pendingEnquiries: number;
    grossRevenue: number;
    netCommission: number;
    refundsTotal: number;
    activeTravellers: number;
    pendingProviders: number;
    reportedReviews: number;
    openTickets: number;
  };
  monthlyTrend: { label: string; revenue: number; bookings: number; registrations: number }[];
  topDestinations: { name: string; bookings: number; revenue: number }[];
}

export default function AdminAnalyticsPage() {
  const [overview, setOverview] = useState<OverviewAnalytics | null>(null);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [providers, setProviders] = useState<AdminProvider[]>([]);

  const load = useCallback(async () => {
    const [oRes, bRes, cRes, pRes] = await Promise.all([
      fetchOverviewApi<OverviewAnalytics>(),
      listEntitiesApi<AdminBooking[]>('bookings'),
      listEntitiesApi<AdminCustomer[]>('customers'),
      listEntitiesApi<AdminProvider[]>('providers'),
    ]);
    if (oRes.ok && oRes.data) setOverview(oRes.data);
    if (bRes.ok && bRes.data) setBookings(bRes.data);
    if (cRes.ok && cRes.data) setCustomers(cRes.data);
    if (pRes.ok && pRes.data) setProviders(pRes.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const repeatCustomers = customers.filter((c) => c.bookingsCount > 1).length;
  const repeatRate = customers.length ? Math.round((repeatCustomers / customers.length) * 100) : 0;
  const avgBookingValue = bookings.length
    ? Math.round(bookings.reduce((a, b) => a + b.totalAmount, 0) / bookings.length)
    : 0;

  const byType = bookings.reduce<Record<string, { count: number; revenue: number }>>((acc, b) => {
    if (!acc[b.serviceType]) acc[b.serviceType] = { count: 0, revenue: 0 };
    acc[b.serviceType].count += 1;
    acc[b.serviceType].revenue += b.totalAmount;
    return acc;
  }, {});

  const handleExportReport = () => {
    if (!overview) return;
    exportRowsToCsv(
      'tripjugaadu-analytics-report.csv',
      overview.monthlyTrend.map((m) => ({
        Month: m.label,
        RevenueINR: m.revenue,
        Bookings: m.bookings,
        NewRegistrations: m.registrations,
      }))
    );
  };

  return (
    <AdminShell
      title="Analytics & Intelligence"
      subtitle="Revenue mix, conversion insights, customer retention, and top destination/provider performance."
      resource="analytics"
      actions={
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-xs font-semibold text-white"
        >
          <Download size={14} />
          Export Report CSV
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">Avg Booking Value</p>
          <p className="text-2xl font-bold text-[#38BDF8] mt-1 tabular-nums">
            ₹{avgBookingValue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">Repeat Traveller Rate</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">{repeatRate}%</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">Verified Providers</p>
          <p className="text-2xl font-bold text-emerald-300 mt-1 tabular-nums">
            {providers.filter((p) => p.status === 'VERIFIED').length} / {providers.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">Net Commission Margin</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">
            ₹{(overview?.metrics.netCommission || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2 mb-3"
          >
            <TrendingUp size={16} className="text-[#38BDF8]" /> Monthly Revenue & Booking Curve
          </h2>
          {overview && <AdminTrendChart data={overview.monthlyTrend} />}
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
          >
            <BarChart3 size={16} className="text-[#38BDF8]" /> Product Category Breakdown
          </h2>
          <div className="space-y-3">
            {Object.entries(byType).map(([type, stat]) => (
              <div key={type} className="p-3 rounded-xl border border-white/10 bg-[#041024] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">{type}</span>
                  <span className="text-[11px] text-[#94A3B8]">{stat.count} bookings</span>
                </div>
                <span className="text-sm font-bold text-[#38BDF8] tabular-nums">
                  ₹{stat.revenue.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h3
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-bold text-white normal-case tracking-normal"
          >
            Destination Revenue Leaderboard
          </h3>
          {overview?.topDestinations.map((d) => (
            <div key={d.name} className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
              <span className="text-white font-semibold">{d.name}</span>
              <span className="text-[#94A3B8]">{d.bookings} bookings</span>
              <span className="font-bold text-[#38BDF8] tabular-nums">₹{d.revenue.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h3
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-bold text-white normal-case tracking-normal"
          >
            Top Performing Providers
          </h3>
          {providers.slice(0, 6).map((p) => (
            <div key={p.id} className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
              <div>
                <span className="text-white font-semibold block">{p.businessName}</span>
                <span className="text-[11px] text-[#94A3B8]">{p.location} • ★ {p.rating}</span>
              </div>
              <span className="font-bold text-[#38BDF8] tabular-nums">
                ₹{p.revenue.toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
