'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Check,
  Copy,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import { BookingRecord } from '@/lib/auth/types';

interface BookingCardProps {
  booking: BookingRecord;
  onCancel?: (bookingId: string) => void;
}

const BOOKING_STATUS_CLASS: Record<BookingRecord['bookingStatus'], string> = {
  Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  Upcoming: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  Completed: 'bg-white/10 text-[#CBD5E1] border-white/20',
  Cancelled: 'bg-red-500/15 text-red-300 border-red-400/35',
  Refunded: 'bg-teal-500/15 text-teal-300 border-teal-400/35',
};

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  const canCancel =
    booking.bookingStatus !== 'Cancelled' &&
    booking.bookingStatus !== 'Completed' &&
    booking.bookingStatus !== 'Refunded';

  const handleCopyRef = () => {
    navigator.clipboard?.writeText(booking.bookingRef).catch(() => {});
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-white/10 hover:border-white/20 bg-[#071B3A]/45 p-5 flex flex-col gap-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex gap-4 min-w-0">
          <img
            src={booking.coverImage}
            alt={booking.title}
            loading="lazy"
            className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/10"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyRef}
                title="Copy booking reference"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#38BDF8] hover:text-white"
              >
                <span>{booking.bookingRef}</span>
                {copiedRef ? <Check size={11} /> : <Copy size={11} />}
              </button>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  BOOKING_STATUS_CLASS[booking.bookingStatus]
                }`}
              >
                {booking.bookingStatus}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 border border-white/10 text-[#CBD5E1]">
                Payment: {booking.paymentStatus}
              </span>
            </div>

            <h3
              style={{ fontFamily: 'var(--font-body)' }}
              className="mt-1.5 text-base font-semibold text-white normal-case tracking-normal line-clamp-1"
            >
              {booking.title}
            </h3>

            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Hosted by <span className="text-[#CBD5E1]">{booking.providerName}</span>
            </p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#94A3B8]">
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} className="text-[#00AEEF]" aria-hidden="true" />
                <span>{booking.destination}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} className="text-[#00AEEF]" aria-hidden="true" />
                <span>
                  {booking.dateLabel} · {booking.timeLabel}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Users size={12} className="text-[#00AEEF]" aria-hidden="true" />
                <span>{booking.travelers} guests</span>
              </span>
            </div>

            {booking.cancellationPolicy && (
              <p className="mt-2 text-[11px] text-[#94A3B8] inline-flex items-center gap-1.5">
                <ShieldCheck size={12} className="text-[#14B8A6] shrink-0" aria-hidden="true" />
                <span>{booking.cancellationPolicy}</span>
              </p>
            )}
          </div>
        </div>

        <div className="sm:text-right shrink-0">
          <span className="text-[11px] text-[#94A3B8] block">Total Amount</span>
          <span className="text-lg font-bold text-white tabular-nums">
            ₹{booking.amount.toLocaleString('en-IN')}
          </span>
          {booking.invoiceNumber && (
            <span className="text-[11px] text-[#64748B] block mt-0.5">
              {booking.invoiceNumber}
            </span>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/bookings/${booking.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
          >
            <Ticket size={14} aria-hidden="true" />
            <span>Digital Ticket</span>
          </Link>

          <Link
            href={`/bookings/${booking.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-[#CBD5E1] hover:text-white transition-colors"
          >
            <FileText size={13} aria-hidden="true" />
            <span>Invoice</span>
          </Link>

          <a
            href={`tel:${booking.providerPhone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-[#CBD5E1] hover:text-white transition-colors"
          >
            <Phone size={13} aria-hidden="true" />
            <span>Contact Provider</span>
          </a>
        </div>

        {canCancel && onCancel && !confirmCancel && (
          <button
            type="button"
            onClick={() => setConfirmCancel(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-red-300 transition-colors"
          >
            <XCircle size={14} aria-hidden="true" />
            <span>Cancel Booking</span>
          </button>
        )}

        {confirmCancel && onCancel && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-red-200">Confirm cancellation?</span>
            <button
              type="button"
              onClick={() => {
                onCancel(booking.id);
                setConfirmCancel(false);
              }}
              className="px-3 py-1 rounded-lg bg-red-500 text-white font-semibold"
            >
              Yes, Cancel
            </button>
            <button
              type="button"
              onClick={() => setConfirmCancel(false)}
              className="px-3 py-1 rounded-lg bg-white/10 text-white"
            >
              Keep
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
