'use client';

import React from 'react';
import {
  Calendar,
  Clock,
  Compass,
  Mail,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BookingRecord } from '@/lib/auth/types';

interface BookingTicketProps {
  booking: BookingRecord;
}

export function BookingTicket({ booking }: BookingTicketProps) {
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <span className="text-xs text-[#94A3B8]">
          Save or print this pass for offline check-in at the destination.
        </span>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-all"
        >
          <Printer size={14} aria-hidden="true" />
          <span>Print / Save PDF Ticket</span>
        </button>
      </div>

      {/* Digital Ticket Container */}
      <article className="rounded-3xl overflow-hidden border border-white/15 bg-[#041024] shadow-2xl">
        {/* Top Branded Strip */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#071B3A] to-[#0A346A]/80 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#00AEEF]/20 border border-[#00AEEF]/40 flex items-center justify-center text-[#38BDF8]">
              <Compass size={18} aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-white block">
                TRIPJUGAADU PASS
              </span>
              <span className="text-[11px] text-[#CBD5E1]">
                Official Digital Reservation Voucher
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#94A3B8] block">
              Booking Reference
            </span>
            <span className="font-mono text-base font-bold text-[#38BDF8]">
              {booking.bookingRef}
            </span>
          </div>
        </div>

        {/* Main Voucher Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  {booking.bookingStatus}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/8 border border-white/15 text-[11px] font-semibold text-white">
                  Payment: {booking.paymentStatus} · ₹{booking.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-2xl font-bold text-white normal-case tracking-tight"
              >
                {booking.title}
              </h2>
              <p className="mt-1 text-sm text-[#CBD5E1]">
                Operated by <strong className="text-white">{booking.providerName}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#010611]/70 border border-white/10 text-xs">
              <div>
                <span className="text-[#94A3B8] block mb-1">Lead Traveller</span>
                <span className="font-semibold text-white">{booking.travellerName}</span>
              </div>
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1 mb-1">
                  <Calendar size={11} className="text-[#00AEEF]" /> Date
                </span>
                <span className="font-semibold text-white">{booking.dateLabel}</span>
              </div>
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1 mb-1">
                  <Clock size={11} className="text-[#00AEEF]" /> Reporting Time
                </span>
                <span className="font-semibold text-white">{booking.timeLabel}</span>
              </div>
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1 mb-1">
                  <Users size={11} className="text-[#00AEEF]" /> Travellers
                </span>
                <span className="font-semibold text-white">{booking.travelers} Guests</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2 text-[#CBD5E1]">
                <MapPin size={15} className="text-[#00AEEF] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-white">Meeting / Check-in Point: </span>
                  <span>{booking.meetingPoint}</span>
                </div>
              </div>
            </div>

            {booking.instructions.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1] block">
                  Important Instructions
                </span>
                <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                  {booking.instructions.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ShieldCheck size={13} className="text-[#14B8A6] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right QR Verification & Provider Contact Panel */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5 lg:border-l lg:border-dashed lg:border-white/15 lg:pl-8">
            <div className="p-5 rounded-2xl bg-white text-[#010611] flex flex-col items-center text-center">
              {/* Crisp Deterministic SVG QR Visual Placeholder */}
              <svg
                width="136"
                height="136"
                viewBox="0 0 100 100"
                role="img"
                aria-label={`Verification QR code for ${booking.bookingRef}`}
                className="mb-3"
              >
                <rect width="100" height="100" fill="#ffffff" />
                <rect x="6" y="6" width="26" height="26" fill="none" stroke="#010611" strokeWidth="5" />
                <rect x="13" y="13" width="12" height="12" fill="#010611" />
                <rect x="68" y="6" width="26" height="26" fill="none" stroke="#010611" strokeWidth="5" />
                <rect x="75" y="13" width="12" height="12" fill="#010611" />
                <rect x="6" y="68" width="26" height="26" fill="none" stroke="#010611" strokeWidth="5" />
                <rect x="13" y="75" width="12" height="12" fill="#010611" />
                <path
                  d="M40 8h8v8h-8zM52 12h8v12h-8zM40 24h8v8h-8zM8 40h12v8H8zM24 44h16v8H24zM48 40h16v8H48zM72 40h20v8H72zM40 56h12v12H40zM58 58h14v8H58zM80 56h12v16H80zM40 76h14v16H40zM62 76h12v8H62zM78 82h14v10H78z"
                  fill="#010611"
                />
              </svg>
              <span className="font-mono text-xs font-bold tracking-wider">
                {booking.bookingRef}
              </span>
              <span className="text-[10px] text-slate-600 mt-0.5">
                Scan at Partner Check-In Desk
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#010611]/65 border border-white/10 space-y-2 text-xs">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#94A3B8] block">
                Provider Desk &amp; Support
              </span>
              <a
                href={`tel:${booking.providerPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white"
              >
                <Phone size={13} className="text-[#00AEEF]" aria-hidden="true" />
                <span>{booking.providerPhone}</span>
              </a>
              <a
                href={`mailto:${booking.providerEmail}`}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white truncate"
              >
                <Mail size={13} className="text-[#00AEEF]" aria-hidden="true" />
                <span className="truncate">{booking.providerEmail}</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
