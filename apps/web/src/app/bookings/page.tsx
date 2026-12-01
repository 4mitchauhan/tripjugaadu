'use client';

import React, { useState } from 'react';
import { Ticket } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { BookingCategory } from '@/lib/auth/types';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BookingCard } from '@/components/dashboard/BookingCard';
import { EmptyState } from '@/components/dashboard/States';

const CATEGORIES: { id: 'all' | BookingCategory; label: string }[] = [
  { id: 'all', label: 'All Bookings' },
  { id: 'stays', label: 'Stays' },
  { id: 'adventures', label: 'Adventures' },
  { id: 'activities', label: 'Activities' },
  { id: 'transport', label: 'Transport' },
];

export default function BookingsPage() {
  const { bookings, cancelBooking } = useAccountData();
  const [category, setCategory] = useState<'all' | BookingCategory>('all');

  const filtered =
    category === 'all'
      ? bookings
      : bookings.filter((b) => b.category === category);

  return (
    <DashboardShell
      title="Bookings & Digital Tickets"
      subtitle="View confirmed vouchers, contact operators, or download mobile boarding passes."
    >
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              category === cat.id
                ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                : 'bg-[#071B3A]/45 border-white/12 text-[#94A3B8] hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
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
          title="No bookings in this category"
          description="Book stays, rafting batches, or transfers through Trip Builder and your vouchers will appear immediately."
          ctaLabel="Explore Stays & Adventures"
          ctaHref="/explore"
        />
      )}
    </DashboardShell>
  );
}
