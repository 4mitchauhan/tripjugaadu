'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ActivityPreferenceOption, TravelStyleOption } from '@/lib/auth/types';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { PreferenceSelector } from '@/components/auth/PreferenceSelector';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [country, setCountry] = useState('India');
  const [bio, setBio] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<ActivityPreferenceOption[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<TravelStyleOption[]>([]);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setPhone(user.phone || '');
    setCity(user.profile.city || '');
    setStateName(user.profile.state || '');
    setCountry(user.profile.country || 'India');
    setBio(user.profile.bio || '');
    setEmergencyContact(user.profile.emergencyContact || '');
    setSelectedActivities(user.preferences.preferredActivities || []);
    setSelectedStyles(user.preferences.travelStyles || []);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');

    const res = await updateProfile({
      fullName,
      phone,
      profile: {
        city,
        state: stateName,
        country,
        bio,
        emergencyContact,
      },
      preferences: {
        preferredActivities: selectedActivities,
        travelStyles: selectedStyles,
      },
    });
    setSaving(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Unable to update profile.');
      return;
    }
    setSavedMsg('Traveller profile & preferences updated.');
  };

  return (
    <DashboardShell
      title="Traveller Profile"
      subtitle="Keep your contact details, verification status, and travel preferences up to date."
    >
      <form onSubmit={handleSave} className="space-y-6">
        {savedMsg && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 flex items-center gap-2 text-xs text-emerald-200"
          >
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 flex items-center gap-2 text-xs text-red-200"
          >
            <AlertCircle size={16} className="text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Personal Information */}
        <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <User size={17} className="text-[#00AEEF]" />
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-bold text-white normal-case tracking-normal"
              >
                Personal Information
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              {user?.isEmailVerified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  <ShieldCheck size={12} /> Email verified
                </span>
              ) : (
                <Link
                  href={`/verify?channel=email&identifier=${encodeURIComponent(user?.email || '')}`}
                  className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 hover:bg-amber-500/25"
                >
                  Verify email →
                </Link>
              )}

              {user?.isPhoneVerified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  <ShieldCheck size={12} /> Phone verified
                </span>
              ) : (
                <Link
                  href={`/verify?channel=phone&identifier=${encodeURIComponent(user?.phone || '')}`}
                  className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 hover:bg-amber-500/25"
                >
                  Verify phone →
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 rounded-xl bg-[#010611]/50 border border-white/10 text-sm text-[#94A3B8] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Mobile Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Emergency Contact (Optional)</label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Name or phone for expeditions"
                className="w-full px-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1">Traveller Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A short note about what drives your journeys..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none resize-none"
            />
          </div>
        </section>

        {/* Travel Preferences */}
        <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-5">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal pb-3 border-b border-white/10"
          >
            Travel Preferences &amp; Style
          </h2>

          <PreferenceSelector
            mode="full"
            city={city}
            stateName={stateName}
            country={country}
            onLocationChange={(field, value) => {
              if (field === 'city') setCity(value);
              if (field === 'state') setStateName(value);
              if (field === 'country') setCountry(value);
            }}
            selectedActivities={selectedActivities}
            onToggleActivity={(act) =>
              setSelectedActivities((prev) =>
                prev.includes(act) ? prev.filter((a) => a !== act) : [...prev, act]
              )
            }
            selectedStyles={selectedStyles}
            onToggleStyle={(style) =>
              setSelectedStyles((prev) =>
                prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
              )
            }
          />
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm inline-flex items-center gap-2 transition-all"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </DashboardShell>
  );
}
