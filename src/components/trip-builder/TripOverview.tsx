'use client';

import React from 'react';
import { MapPin, Calendar, BedDouble, Compass } from 'lucide-react';
import { CityTripGroup, TripCartItem } from '@/lib/tripCartTypes';
import { formatDisplayDate } from '@/lib/tripDateUtils';

interface TripOverviewProps {
  cityGroups: CityTripGroup[];
  items: TripCartItem[];
  onJumpToCity?: (city: string) => void;
}

export function TripOverview({ cityGroups, items, onJumpToCity }: TripOverviewProps) {
  if (items.length === 0) return null;

  const stayCount = items.filter((i) => i.item.type === 'stay').length;
  const activityCount = items.length - stayCount;

  const datedStarts = items
    .map((i) => i.startDate)
    .filter((d): d is string => Boolean(d))
    .sort();
  const datedEnds = items
    .map((i) => i.endDate || i.startDate)
    .filter((d): d is string => Boolean(d))
    .sort();

  const dateSpanLabel =
    datedStarts.length > 0
      ? datedStarts[0] === datedEnds[datedEnds.length - 1]
        ? formatDisplayDate(datedStarts[0])
        : `${formatDisplayDate(datedStarts[0])} – ${formatDisplayDate(datedEnds[datedEnds.length - 1])}`
      : 'Dates pending';

  return (
    <section
      aria-label="Trip overview"
      className="rounded-xl bg-[#071B3A]/45 border border-[var(--border-color)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      {/* Cities Route Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#94A3B8] mr-1">Route:</span>
        {cityGroups.map((group, idx) => (
          <React.Fragment key={group.destinationId}>
            <button
              type="button"
              onClick={() => onJumpToCity?.(group.destinationId)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-medium text-[#F8FAFC] transition-colors"
            >
              <MapPin size={12} className="text-[#38BDF8]" />
              <span>{group.destinationName}</span>
              <span className="text-[#94A3B8]">({group.items.length})</span>
            </button>
            {idx < cityGroups.length - 1 && (
              <span className="text-[#94A3B8] text-xs" aria-hidden="true">
                →
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Trip Meta Summary */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#CBD5E1] shrink-0">
        <span className="inline-flex items-center gap-1.5">
          <Calendar size={13} className="text-[#38BDF8]" />
          <span>{dateSpanLabel}</span>
        </span>
        {stayCount > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <BedDouble size={13} className="text-[#38BDF8]" />
            <span>
              {stayCount} {stayCount === 1 ? 'Stay' : 'Stays'}
            </span>
          </span>
        )}
        {activityCount > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <Compass size={13} className="text-[#14B8A6]" />
            <span>
              {activityCount} {activityCount === 1 ? 'Activity' : 'Activities'}
            </span>
          </span>
        )}
      </div>
    </section>
  );
}
