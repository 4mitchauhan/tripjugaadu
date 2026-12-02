'use client';

import React from 'react';
import { Compass } from 'lucide-react';
import { PublicUser } from '@/lib/auth/types';
import {
  TravelerPassportStats,
  TravelerTierName,
} from '@/lib/auth/profileMetrics';

interface TravelPassportCardProps {
  user: PublicUser;
  passport: TravelerPassportStats;
}

const TIER_TRACK: TravelerTierName[] = [
  'Explorer',
  'Adventurer',
  'Trailblazer',
  'Voyager',
  'Legend',
];

export function TravelPassportCard({ user, passport }: TravelPassportCardProps) {
  const initials = `${user.firstName?.[0] || 'T'}${user.lastName?.[0] || ''}`.toUpperCase();

  return (
    <section className="rounded-2xl border border-white/10 bg-[#041024]/90 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/15 bg-[#071B3A] flex items-center justify-center shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm font-bold text-[#38BDF8]">{initials}</span>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Compass size={13} className="text-[#00AEEF] shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
                TripJugaadu Travel Passport
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-white">
                {passport.tier} Level 0{passport.level}
              </span>
              <span className="text-xs text-[#64748B]">·</span>
              <span className="text-xs font-mono text-[#94A3B8] truncate">
                {passport.username}
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-[#CBD5E1] tabular-nums">
          {passport.completedTrips} trips · {passport.destinationsExplored} destinations ·{' '}
          {passport.activitiesCompleted} activities · {passport.reviewsCount} reviews
        </div>
      </div>

      {/* Subtle Tier Progression Track */}
      <div className="space-y-2">
        <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
          <div
            style={{ width: `${passport.progressPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#00AEEF] to-[#14B8A6] transition-all duration-500"
          />
        </div>

        <div className="grid grid-cols-5 gap-1 pt-0.5">
          {TIER_TRACK.map((tierName, idx) => {
            const tierLevel = idx + 1;
            const reached = passport.level >= tierLevel;
            const isCurrent = passport.level === tierLevel;
            return (
              <div key={tierName} className="text-left sm:text-center">
                <span
                  className={`text-[11px] font-medium block truncate ${
                    isCurrent
                      ? 'text-[#38BDF8] font-semibold'
                      : reached
                        ? 'text-[#CBD5E1]'
                        : 'text-[#64748B]'
                  }`}
                >
                  {tierName}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
