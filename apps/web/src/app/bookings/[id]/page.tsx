'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BookingTicket } from '@/components/dashboard/BookingTicket';
import { EmptyState } from '@/components/dashboard/States';

export default function BookingTicketDetailPage() {
  const params = useParams();
  const bookingId = String(params?.id || '');
  const { bookings } = useAccountData();

  const booking = bookings.find(
    (b) => b.id === bookingId || b.bookingRef === bookingId
  );

  return (
    <DashboardShell>
      <div className="print:hidden">
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to All Bookings</span>
        </Link>
      </div>

      {!booking ? (
        <EmptyState
          title="Booking ticket not found"
          description="We could not locate that voucher in your account history."
          ctaLabel="View My Bookings"
          ctaHref="/bookings"
        />
      ) : (
        <BookingTicket booking={booking} />
      )}
    </DashboardShell>
  );
}
