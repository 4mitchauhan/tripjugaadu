'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Download,
  MapPin,
  Share2,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BookingCard } from '@/components/dashboard/BookingCard';
import { EmptyState } from '@/components/dashboard/States';

export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = String(params?.id || '');
  const { trips, bookings, duplicateTrip, deleteTrip, cancelBooking } =
    useAccountData();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const trip = trips.find((t) => t.id === tripId);
  const linkedBookings = trip
    ? bookings.filter(
        (b) => b.tripId === trip.id || b.destinationId === trip.destinationId
      )
    : [];

  const handleShare = () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <DashboardShell>
      <Link
        href="/trips"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8] hover:text-white"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        <span>Back to My Trips</span>
      </Link>

      {!trip ? (
        <EmptyState
          title="Itinerary not found"
          description="This saved trip may have been deleted or belongs to another account."
          ctaLabel="View My Trips"
          ctaHref="/trips"
        />
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl overflow-hidden border border-white/12 bg-[#071B3A]/45">
            <div className="relative h-52 sm:h-64 w-full">
              <img
                src={trip.coverImage}
                alt={trip.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#010611] via-[#010611]/45 to-transparent" />
              <div className="absolute bottom-5 inset-x-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-[#00AEEF]/20 border border-[#00AEEF]/40 text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    {trip.status}
                  </span>
                  <h1
                    style={{ fontFamily: 'var(--font-body)' }}
                    className="mt-2 text-2xl sm:text-3xl font-bold text-white normal-case tracking-normal"
                  >
                    {trip.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} className="text-[#00AEEF]" />
                      {trip.destination}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={13} className="text-[#00AEEF]" />
                      {trip.startDate} → {trip.endDate} ({trip.daysCount} days)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={13} className="text-[#00AEEF]" />
                      {trip.travelers} travellers
                    </span>
                  </div>
                </div>

                <div className="sm:text-right">
                  <span className="text-xs text-[#94A3B8] block">Estimated Total</span>
                  <span className="text-2xl font-bold text-white tabular-nums">
                    ₹{trip.estimatedCost.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white"
                >
                  {copiedShare ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
                  <span>{copiedShare ? 'Link Copied' : 'Share Trip'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white"
                >
                  <Download size={14} />
                  <span>Download Itinerary</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const copy = duplicateTrip(trip.id);
                    if (copy) router.push(`/trips/${copy.id}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white"
                >
                  <Copy size={14} />
                  <span>Duplicate</span>
                </button>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-400/30 hover:bg-red-500/15 text-xs font-semibold text-red-300"
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        deleteTrip(trip.id);
                        router.push('/trips');
                      }}
                      className="px-3 py-2 rounded-xl bg-red-500 text-white font-semibold"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-2 rounded-xl bg-white/10 text-white"
                    >
                      Keep
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5">
                <Link
                  href={`/destination/${trip.destinationId}`}
                  className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-[#CBD5E1] hover:text-white"
                >
                  Destination Guide
                </Link>
                <Link
                  href="/trip-builder"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                >
                  <span>Edit in Trip Builder</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Day-by-Day Itinerary Stops */}
          <div className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-6 space-y-4">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal"
            >
              Day-by-Day Itinerary ({trip.items.length} planned services)
            </h2>

            {trip.items.length > 0 ? (
              <ol className="relative border-l border-white/12 ml-2 space-y-5">
                {trip.items.map((item) => (
                  <li key={item.id} className="pl-5 relative">
                    <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#00AEEF]" />
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                          {item.dayNumber ? `DAY ${String(item.dayNumber).padStart(2, '0')} · ` : ''}
                          {item.type}
                        </span>
                        <p className="text-sm font-semibold text-white mt-0.5">{item.title}</p>
                        <span className="text-xs text-[#94A3B8]">{item.city}</span>
                      </div>
                      <span className="text-sm font-bold text-white tabular-nums shrink-0">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-[#94A3B8]">
                No stays or activities attached to this draft yet. Open Trip Builder or explore destinations to add items.
              </p>
            )}
          </div>

          {/* Linked Purchased Bookings Inside This Trip */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
              >
                <Ticket size={16} className="text-[#00AEEF]" aria-hidden="true" />
                <span>Purchased Bookings in This Trip ({linkedBookings.length})</span>
              </h2>
              <Link
                href="/bookings"
                className="text-xs font-semibold text-[#38BDF8] hover:text-white"
              >
                All Bookings →
              </Link>
            </div>

            {linkedBookings.length > 0 ? (
              <div className="space-y-4">
                {linkedBookings.map((b) => (
                  <BookingCard key={b.id} booking={b} onCancel={cancelBooking} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Ticket size={20} />}
                title="No purchased bookings linked to this trip yet"
                description="Review your planned items in Trip Builder and complete checkout to receive digital vouchers."
                ctaLabel="Review & Book in Trip Builder"
                ctaHref="/trip-builder"
              />
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
