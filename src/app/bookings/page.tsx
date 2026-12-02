'use client';

import React, { useMemo, useState } from 'react';
import { Search, Ticket } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { BookingCategory, BookingRecord } from '@/lib/auth/types';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BookingCard } from '@/components/dashboard/BookingCard';
import { EmptyState, ListSkeleton } from '@/components/dashboard/States';

const CATEGORIES: { id: 'all' | BookingCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'stays', label: 'Hotels' },
  { id: 'adventures', label: 'Adventures' },
  { id: 'activities', label: 'Activities' },
  { id: 'transport', label: 'Transportation' },
  { id: 'guides', label: 'Guides' },
  { id: 'packages', label: 'Packages' },
];

const STATUS_FILTERS: ('All' | BookingRecord['bookingStatus'])[] = [
  'All',
  'Confirmed',
  'Pending',
  'Completed',
  'Cancelled',
  'Refunded',
];

export default function BookingsPage() {
  const { bookings, isHydrated, cancelBooking } = useAccountData();
  const [category, setCategory] = useState<'all' | BookingCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingRecord['bookingStatus']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'amount_desc'>('newest');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings
      .filter((b) => (category === 'all' ? true : b.category === category))
      .filter((b) =>
        statusFilter === 'All' ? true : b.bookingStatus === statusFilter
      )
      .filter((b) =>
        !q
          ? true
          : b.title.toLowerCase().includes(q) ||
            b.bookingRef.toLowerCase().includes(q) ||
            b.providerName.toLowerCase().includes(q) ||
            b.destination.toLowerCase().includes(q)
      )
      .sort((a, b) =>
        sortBy === 'amount_desc'
          ? b.amount - a.amount
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [bookings, category, statusFilter, searchQuery, sortBy]);

  return (
    <DashboardShell
      title="Booking Center"
      subtitle="Individual purchased services inside your trips — digital tickets, cancellation policies, invoices, and provider contact."
    >
      {/* Search, Status & Sort Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search booking ID, provider, or destination..."
            aria-label="Search bookings"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#071B3A]/55 border border-white/12 focus:border-[#00AEEF] text-xs text-white placeholder-[#94A3B8] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | BookingRecord['bookingStatus'])
            }
            aria-label="Filter by booking status"
            className="px-3 py-2 rounded-xl bg-[#071B3A]/55 border border-white/12 text-xs text-white outline-none"
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'amount_desc')}
            aria-label="Sort bookings"
            className="px-3 py-2 rounded-xl bg-[#071B3A]/55 border border-white/12 text-xs text-white outline-none"
          >
            <option value="newest">Sort: Latest first</option>
            <option value="amount_desc">Sort: Highest amount</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              category === cat.id
                ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                : 'bg-[#071B3A]/45 border-white/12 text-[#94A3B8] hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {!isHydrated ? (
        <ListSkeleton rows={3} />
      ) : filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={cancelBooking}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Ticket size={22} />}
          title="No matching bookings"
          description="Book stays, rafting batches, guides, or transfers through Trip Builder and your vouchers will appear here."
          ctaLabel="Explore Stays & Adventures"
          ctaHref="/explore"
        />
      )}
    </DashboardShell>
  );
}
