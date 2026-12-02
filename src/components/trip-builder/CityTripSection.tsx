'use client';

import React from 'react';
import {
  MapPin,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { CityTripGroup } from '@/lib/tripCartTypes';
import { getRegionForCity } from '@/lib/tripPricing';
import { formatDisplayDate } from '@/lib/tripDateUtils';
import { TripItemCard } from './TripItemCard';

interface CityTripSectionProps {
  group: CityTripGroup;
  index: number;
  totalCities: number;
  isCollapsed: boolean;
  onToggleCollapse: (city: string) => void;
  onMoveCity?: (index: number, direction: -1 | 1) => void;
  formatPrice: (amount: number) => string;
  onUpdateDates: (
    cartItemId: string,
    startDate?: string,
    endDate?: string,
    timeSlot?: string
  ) => void;
  onUpdateGuests: (cartItemId: string, guests: number) => void;
  onRemoveItem: (cartItemId: string) => void;
}

export function CityTripSection({
  group,
  index,
  totalCities,
  isCollapsed,
  onToggleCollapse,
  onMoveCity,
  formatPrice,
  onUpdateDates,
  onUpdateGuests,
  onRemoveItem
}: CityTripSectionProps) {
  const region = getRegionForCity(group.city);

  const cityStarts = group.items
    .map((i) => i.startDate)
    .filter((d): d is string => Boolean(d))
    .sort();
  const cityEnds = group.items
    .map((i) => i.endDate || i.startDate)
    .filter((d): d is string => Boolean(d))
    .sort();

  const cityDateSpan =
    cityStarts.length > 0
      ? cityStarts[0] === cityEnds[cityEnds.length - 1]
        ? formatDisplayDate(cityStarts[0])
        : `${formatDisplayDate(cityStarts[0])} – ${formatDisplayDate(cityEnds[cityEnds.length - 1])}`
      : null;

  return (
    <section
      id={`dest-${group.destinationId}`}
      aria-label={`${group.destinationName} trip section`}
      className="rounded-2xl bg-[#071B3A]/45 border border-[var(--border-color)] transition-colors"
    >
      {/* ── DESTINATION GROUP HEADER ── */}
      <div
        className={`px-5 py-4 flex flex-wrap items-center justify-between gap-3 ${
          isCollapsed ? 'rounded-2xl' : 'rounded-t-2xl border-b border-[var(--border-color)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onToggleCollapse(group.destinationId)}
          aria-expanded={!isCollapsed}
          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-[#00AEEF]/10 border border-[#00AEEF]/25 flex items-center justify-center text-[#38BDF8] shrink-0">
            <MapPin size={17} />
          </div>

          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-semibold text-[#F8FAFC] normal-case font-sans leading-tight truncate">
              {group.destinationName}, {region}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8] mt-0.5">
              <span>
                {group.items.length} {group.items.length === 1 ? 'item' : 'items'}
              </span>
              {cityDateSpan && (
                <>
                  <span>•</span>
                  <span className="text-[#CBD5E1]">{cityDateSpan}</span>
                </>
              )}
              <span>•</span>
              <span className="font-semibold text-[#F8FAFC] tabular-nums">
                Subtotal — {formatPrice(group.subtotal)}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {group.hasDateWarnings && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-[#F59E0B] text-xs font-medium">
              <AlertTriangle size={12} />
              <span>Dates needed</span>
            </span>
          )}

          {totalCities > 1 && onMoveCity && (
            <div className="inline-flex items-center rounded-lg bg-[#010611]/60 border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => onMoveCity(index, -1)}
                disabled={index === 0}
                aria-label={`Move ${group.city} earlier`}
                title="Move earlier"
                className="p-1.5 text-[#CBD5E1] hover:text-white disabled:opacity-30"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => onMoveCity(index, 1)}
                disabled={index === totalCities - 1}
                aria-label={`Move ${group.city} later`}
                title="Move later"
                className="p-1.5 text-[#CBD5E1] hover:text-white disabled:opacity-30"
              >
                <ArrowDown size={14} />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onToggleCollapse(group.destinationId)}
            aria-label={isCollapsed ? `Expand ${group.destinationName}` : `Collapse ${group.destinationName}`}
            className="p-2 rounded-lg hover:bg-white/10 text-[#CBD5E1] transition-colors"
          >
            {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>
      </div>

      {/* ── CITY BODY ── */}
      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-3.5">
          {group.warnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-1 text-xs sm:text-sm text-amber-200">
              {group.warnings.map((warning, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5 text-[#F59E0B]" />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            {group.items.map((cartItem) => (
              <TripItemCard
                key={cartItem.cartItemId}
                cartItem={cartItem}
                formatPrice={formatPrice}
                onUpdateDates={onUpdateDates}
                onUpdateGuests={onUpdateGuests}
                onRemove={onRemoveItem}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
