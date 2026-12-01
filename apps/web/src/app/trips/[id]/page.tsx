'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Copy,
  MapPin,
  Trash2,
  Users,
} from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { EmptyState } from '@/components/dashboard/States';

export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = String(params?.id || '');
  const { trips, duplicateTrip, deleteTrip } = useAccountData();

  const trip = trips.find((t) => t.id === tripId);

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
          <div className="rounded-3xl overflow-hidden border border-white/12 bg-[#071B3A]/50">
            <div className="relative h-52 sm:h-64 w-full">
              <img
                src={trip.coverImage}
                alt={trip.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#010611] via-[#010611]/40 to-transparent" />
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

            <div className="p-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const copy = duplicateTrip(trip.id);
                    if (copy) router.push(`/trips/${copy.id}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white"
                >
                  <Copy size={14} />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteTrip(trip.id);
                    router.push('/trips');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-400/30 hover:bg-red-500/15 text-xs font-semibold text-red-300"
                >
                  <Trash2 size={14} />
                  <span>Delete Trip</span>
                </button>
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
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                >
                  <span>Edit in Trip Builder</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Selected Itinerary Stops */}
          <div className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal"
            >
              Planned Stays &amp; Activities ({trip.items.length})
            </h2>

            {trip.items.length > 0 ? (
              <div className="divide-y divide-white/10">
                {trip.items.map((item) => (
                  <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                        {item.dayNumber ? `Day ${item.dayNumber} · ` : ''}
                        {item.type}
                      </span>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <span className="text-xs text-[#94A3B8]">{item.city}</span>
                    </div>
                    <span className="text-sm font-bold text-white tabular-nums">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#94A3B8]">
                No stays or activities attached to this draft yet. Open Trip Builder or explore destinations to add items.
              </p>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
