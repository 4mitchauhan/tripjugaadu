'use client';

import React from 'react';
import { Check, MapPin, Compass } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  ActivityPreferenceOption,
  TRAVEL_STYLE_OPTIONS,
  TravelStyleOption,
} from '@/lib/auth/types';

interface PreferenceSelectorProps {
  mode: 'profile-step' | 'style-step' | 'full';
  city?: string;
  stateName?: string;
  country?: string;
  onLocationChange?: (field: 'city' | 'state' | 'country', value: string) => void;
  selectedActivities: ActivityPreferenceOption[];
  onToggleActivity: (activity: ActivityPreferenceOption) => void;
  selectedStyles: TravelStyleOption[];
  onToggleStyle: (style: TravelStyleOption) => void;
}

export function PreferenceSelector({
  mode,
  city = '',
  stateName = '',
  country = 'India',
  onLocationChange,
  selectedActivities,
  onToggleActivity,
  selectedStyles,
  onToggleStyle,
}: PreferenceSelectorProps) {
  const showLocationAndActivities = mode === 'profile-step' || mode === 'full';
  const showStyles = mode === 'style-step' || mode === 'full';

  return (
    <div className="space-y-6">
      {showLocationAndActivities && onLocationChange && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1]">
            <MapPin size={14} className="text-[#00AEEF]" aria-hidden="true" />
            <span>Home Base (Optional)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => onLocationChange('city', e.target.value)}
                placeholder="e.g. Delhi, Pune"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">State</label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => onLocationChange('state', e.target.value)}
                placeholder="e.g. Uttarakhand"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => onLocationChange('country', e.target.value)}
                placeholder="India"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {showLocationAndActivities && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1]">
              <Compass size={14} className="text-[#00AEEF]" aria-hidden="true" />
              <span>Favourite Experiences &amp; Terrains</span>
            </span>
            <span className="text-[11px] text-[#94A3B8]">
              {selectedActivities.length} selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {ACTIVITY_OPTIONS.map((activity) => {
              const active = selectedActivities.includes(activity);
              return (
                <button
                  key={activity}
                  type="button"
                  onClick={() => onToggleActivity(activity)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-all ${
                    active
                      ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                      : 'bg-[#010611]/70 border-white/15 text-[#CBD5E1] hover:border-white/30'
                  }`}
                >
                  {active && <Check size={12} className="text-[#38BDF8]" aria-hidden="true" />}
                  <span>{activity}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showStyles && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1]">
              Preferred Travel Style
            </span>
            <span className="text-[11px] text-[#94A3B8]">Select any that fit</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TRAVEL_STYLE_OPTIONS.map((style) => {
              const active = selectedStyles.includes(style.id);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onToggleStyle(style.id)}
                  aria-pressed={active}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    active
                      ? 'bg-[#00AEEF]/18 border-[#00AEEF] text-white'
                      : 'bg-[#010611]/70 border-white/12 text-[#CBD5E1] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold">{style.label}</span>
                    {active && <Check size={13} className="text-[#38BDF8]" aria-hidden="true" />}
                  </div>
                  <p className="mt-1 text-[10px] text-[#94A3B8] leading-snug">
                    {style.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
