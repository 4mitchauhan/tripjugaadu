'use client';

import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Loader2, SlidersHorizontal } from 'lucide-react';
import {
  ACCOMMODATION_OPTIONS,
  ACTIVITY_OPTIONS,
  AccommodationPreference,
  ActivityPreferenceOption,
  PublicUser,
  TRAVEL_STYLE_OPTIONS,
  TravelStyleOption,
  TripDurationOption,
} from '@/lib/auth/types';

interface TravelPreferencesPanelProps {
  user: PublicUser;
  onSavePreferences: (
    preferences: Partial<PublicUser['preferences']>
  ) => Promise<{ ok: boolean; message?: string }>;
  onLogActivity: (action: string, detail: string) => void;
}

const DURATION_OPTIONS: { id: TripDurationOption; label: string }[] = [
  { id: '1-3', label: '1–3 days' },
  { id: '4-7', label: '4–7 days' },
  { id: '8-14', label: '8–14 days' },
  { id: '15+', label: '15+ days' },
];

export function TravelPreferencesPanel({
  user,
  onSavePreferences,
  onLogActivity,
}: TravelPreferencesPanelProps) {
  const [styles, setStyles] = useState<TravelStyleOption[]>(
    user.preferences.travelStyles || []
  );
  const [activities, setActivities] = useState<ActivityPreferenceOption[]>(
    user.preferences.preferredActivities || []
  );
  const [accommodations, setAccommodations] = useState<AccommodationPreference[]>(
    user.preferences.accommodationPreferences || []
  );
  const [budgetMax, setBudgetMax] = useState<number>(
    user.preferences.budgetMax ?? 45000
  );
  const [travelPace, setTravelPace] = useState<number>(
    user.preferences.travelPace ?? 50
  );
  const [preferredDuration, setPreferredDuration] = useState<TripDurationOption>(
    user.preferences.preferredDuration || '4-7'
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setStyles(user.preferences.travelStyles || []);
    setActivities(user.preferences.preferredActivities || []);
    setAccommodations(user.preferences.accommodationPreferences || []);
    setBudgetMax(user.preferences.budgetMax ?? 45000);
    setTravelPace(user.preferences.travelPace ?? 50);
    setPreferredDuration(user.preferences.preferredDuration || '4-7');
  }, [user]);

  const toggleStyle = (id: TravelStyleOption) => {
    setStyles((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleActivity = (id: ActivityPreferenceOption) => {
    setActivities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAccommodation = (id: AccommodationPreference) => {
    setAccommodations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    const res = await onSavePreferences({
      travelStyles: styles,
      preferredActivities: activities,
      accommodationPreferences: accommodations,
      budgetMin: 5000,
      budgetMax,
      travelPace,
      preferredDuration,
    });
    setSaving(false);
    if (res.ok) {
      onLogActivity(
        'Travel preferences updated',
        `${styles.length} styles · ${activities.length} activities`
      );
      setSavedNotice('Travel preferences saved — recommendations updated.');
      setTimeout(() => setSavedNotice(''), 3200);
    }
  };

  const paceLabel =
    travelPace <= 30
      ? 'Relaxed & slow mornings'
      : travelPace >= 70
        ? 'Packed & high energy'
        : 'Balanced pace';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal size={17} className="text-[#00AEEF]" aria-hidden="true" />
            <div>
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Travel Preferences
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Shapes destination suggestions, stay filters, and Trip Builder defaults.
              </p>
            </div>
          </div>

          {savedNotice && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300"
            >
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>{savedNotice}</span>
            </span>
          )}
        </div>

        {/* Travel Style */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1]">
              Travel Style
            </span>
            <span className="text-xs text-[#94A3B8]">{styles.length} selected</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {TRAVEL_STYLE_OPTIONS.map((opt) => {
              const active = styles.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleStyle(opt.id)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#00AEEF]/14 border-[#00AEEF]/60 text-white'
                      : 'bg-[#010611]/55 border-white/10 hover:border-white/25 text-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{opt.label}</span>
                    {active && (
                      <Check size={13} className="text-[#38BDF8] shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <span className="mt-1 block text-[11px] text-[#94A3B8] line-clamp-1">
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Activity Preferences */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1]">
              Activity Preferences
            </span>
            <span className="text-xs text-[#94A3B8]">{activities.length} selected</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_OPTIONS.map((activity) => {
              const active = activities.includes(activity);
              return (
                <button
                  key={activity}
                  type="button"
                  onClick={() => toggleActivity(activity)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#00AEEF]/16 border-[#00AEEF]/60 text-white'
                      : 'bg-[#010611]/55 border-white/10 hover:border-white/25 text-[#CBD5E1]'
                  }`}
                >
                  {active && <Check size={12} className="text-[#38BDF8]" aria-hidden="true" />}
                  <span>{activity}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accommodation Preference */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1] block">
            Accommodation Preference
          </span>
          <div className="flex flex-wrap gap-2">
            {ACCOMMODATION_OPTIONS.map((stay) => {
              const active = accommodations.includes(stay);
              return (
                <button
                  key={stay}
                  type="button"
                  onClick={() => toggleAccommodation(stay)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#00AEEF]/16 border-[#00AEEF]/60 text-white'
                      : 'bg-[#010611]/55 border-white/10 hover:border-white/25 text-[#CBD5E1]'
                  }`}
                >
                  {active && <Check size={12} className="text-[#38BDF8]" aria-hidden="true" />}
                  <span>{stay}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Slider + Pace Slider + Duration */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2 border-t border-white/10">
          {/* Budget Preference */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pref-budget" className="font-semibold text-[#CBD5E1]">
                Budget per Trip
              </label>
              <span className="font-semibold text-[#38BDF8] tabular-nums">
                ₹5,000 — ₹{budgetMax >= 100000 ? '1,00,000+' : budgetMax.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              id="pref-budget"
              type="range"
              min={5000}
              max={100000}
              step={2500}
              value={budgetMax}
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="w-full accent-[#00AEEF] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#64748B]">
              <span>₹5,000</span>
              <span>₹50,000</span>
              <span>₹1,00,000+</span>
            </div>
          </div>

          {/* Travel Pace */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pref-pace" className="font-semibold text-[#CBD5E1]">
                Travel Pace
              </label>
              <span className="text-[#38BDF8] font-medium">{paceLabel}</span>
            </div>
            <input
              id="pref-pace"
              type="range"
              min={0}
              max={100}
              step={10}
              value={travelPace}
              onChange={(e) => setTravelPace(Number(e.target.value))}
              className="w-full accent-[#00AEEF] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#64748B]">
              <span>Relaxed</span>
              <span>Balanced</span>
              <span>Packed</span>
            </div>
          </div>

          {/* Preferred Trip Duration */}
          <div className="space-y-2.5">
            <span className="text-xs font-semibold text-[#CBD5E1] block">
              Preferred Trip Duration
            </span>
            <div className="grid grid-cols-2 gap-2">
              {DURATION_OPTIONS.map((opt) => {
                const active = preferredDuration === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreferredDuration(opt.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#00AEEF]/16 border-[#00AEEF]/60 text-white'
                        : 'bg-[#010611]/55 border-white/10 hover:border-white/25 text-[#CBD5E1]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] text-xs font-bold transition-colors"
          >
            {saving && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
            <span>{saving ? 'Saving Preferences...' : 'Save Travel Preferences'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
