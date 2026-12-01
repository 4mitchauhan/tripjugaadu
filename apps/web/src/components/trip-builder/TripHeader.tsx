'use client';

import React, { useState } from 'react';
import { List, CalendarDays, Share2, Check, ArrowUpDown, Trash2 } from 'lucide-react';

interface TripHeaderProps {
  itemCount: number;
  cityCount: number;
  viewMode: 'list' | 'timeline';
  onViewModeChange: (mode: 'list' | 'timeline') => void;
  onSortByDate: () => void;
  onGetShareLink: () => string;
  onClearTrip: () => void;
}

export function TripHeader({
  itemCount,
  cityCount,
  viewMode,
  onViewModeChange,
  onSortByDate,
  onGetShareLink,
  onClearTrip
}: TripHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const url = onGetShareLink();
    if (navigator.clipboard && url) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[var(--border-color)]">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
          Trip Builder
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] normal-case font-sans">
          Your Trip
        </h1>
        <p className="text-sm text-[#CBD5E1]">
          {itemCount > 0
            ? `${itemCount} ${itemCount === 1 ? 'selection' : 'selections'} organized across ${cityCount} ${cityCount === 1 ? 'city' : 'cities'}`
            : 'All your selected stays, adventures, and experiences in one itinerary.'}
        </p>
      </div>

      {itemCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle */}
          <div
            role="group"
            aria-label="Itinerary view mode"
            className="inline-flex items-center p-1 rounded-lg bg-[#071B3A]/70 border border-[var(--border-color)]"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#00AEEF] text-[#010611]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              <List size={14} />
              <span>By City</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('timeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'timeline'
                  ? 'bg-[#00AEEF] text-[#010611]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              <CalendarDays size={14} />
              <span>Timeline</span>
            </button>
          </div>

          {cityCount > 1 && (
            <button
              type="button"
              onClick={onSortByDate}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#071B3A]/60 hover:bg-[#071B3A] border border-[var(--border-color)] text-xs font-medium text-[#CBD5E1] hover:text-white transition-colors"
            >
              <ArrowUpDown size={13} className="text-[#38BDF8]" />
              <span>Sort by Date</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#071B3A]/60 hover:bg-[#071B3A] border border-[var(--border-color)] text-xs font-medium text-[#CBD5E1] hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check size={13} className="text-[#14B8A6]" />
                <span className="text-[#14B8A6]">Link Copied</span>
              </>
            ) : (
              <>
                <Share2 size={13} className="text-[#38BDF8]" />
                <span>Share Trip</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClearTrip}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-transparent hover:bg-rose-500/10 border border-[var(--border-color)] hover:border-rose-400/40 text-xs font-medium text-[#94A3B8] hover:text-rose-300 transition-colors"
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>
      )}
    </header>
  );
}
