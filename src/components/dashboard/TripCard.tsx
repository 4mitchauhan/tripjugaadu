'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Copy,
  MapPin,
  Trash2,
  Users,
} from 'lucide-react';
import { SavedTripRecord } from '@/lib/auth/types';

interface TripCardProps {
  trip: SavedTripRecord;
  featured?: boolean;
  onDuplicate?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const STATUS_BADGE_MAP: Record<SavedTripRecord['status'], string> = {
  Upcoming: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  Ongoing: 'bg-teal-500/20 text-teal-300 border-teal-400/35',
  Planned: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/35',
  Draft: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  Cancelled: 'bg-red-500/15 text-red-300 border-red-400/35',
};

export function TripCard({
  trip,
  featured = false,
  onDuplicate,
  onDelete,
}: TripCardProps) {
  return (
    <div
      className={`group rounded-2xl overflow-hidden border border-white/10 hover:border-[#00AEEF]/35 bg-[#071B3A]/50 transition-all flex flex-col ${
        featured ? 'md:grid md:grid-cols-12' : ''
      }`}
    >
      {/* Cover Photo */}
      <div
        className={`relative overflow-hidden bg-[#040E21] shrink-0 ${
          featured ? 'h-52 md:h-auto md:col-span-5' : 'h-44 w-full'
        }`}
      >
        <img
          src={trip.coverImage}
          alt={trip.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#010611]/75 via-transparent to-[#010611]/30" />
        <span
          className={`absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] border backdrop-blur-md ${
            STATUS_BADGE_MAP[trip.status]
          }`}
        >
          {trip.status}
        </span>
      </div>

      {/* Trip Body */}
      <div
        className={`p-5 flex-1 flex flex-col justify-between gap-4 ${
          featured ? 'md:col-span-7 md:p-6' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1 text-[#CBD5E1]">
              <MapPin size={12} className="text-[#00AEEF]" aria-hidden="true" />
              <span>{trip.destination}</span>
            </span>
            <span className="text-[11px]">{trip.daysCount} days</span>
          </div>

          <h3
            style={{ fontFamily: 'var(--font-body)' }}
            className="mt-2 text-lg font-semibold text-white normal-case tracking-normal"
          >
            {trip.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#CBD5E1]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} className="text-[#00AEEF]" aria-hidden="true" />
              <span>
                {trip.startDate} → {trip.endDate}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users size={13} className="text-[#00AEEF]" aria-hidden="true" />
              <span>{trip.travelers} travellers</span>
            </span>
          </div>
        </div>

        <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-[#94A3B8] block">Estimated Total</span>
            <span className="text-base font-bold text-white tabular-nums">
              ₹{trip.estimatedCost.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onDuplicate && (
              <button
                type="button"
                onClick={() => onDuplicate(trip.id)}
                aria-label={`Duplicate ${trip.title}`}
                title="Duplicate trip"
                className="p-2 rounded-xl border border-white/12 hover:border-white/30 text-[#94A3B8] hover:text-white transition-colors"
              >
                <Copy size={14} aria-hidden="true" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(trip.id)}
                aria-label={`Delete ${trip.title}`}
                title="Delete trip"
                className="p-2 rounded-xl border border-white/12 hover:border-red-400/50 text-[#94A3B8] hover:text-red-300 transition-colors"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            )}
            <Link
              href={`/trips/${trip.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold text-white transition-colors"
            >
              <span>Open Trip</span>
            </Link>
            <Link
              href="/trip-builder"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
            >
              <span>Manage</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
