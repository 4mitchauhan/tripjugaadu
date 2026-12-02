'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Edit3,
  Globe,
  Loader2,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { PublicUser } from '@/lib/auth/types';

interface PersonalInfoAndVerificationProps {
  user: PublicUser;
  onUpdateProfile: (updates: {
    fullName?: string;
    phone?: string;
    profile?: Partial<PublicUser['profile']>;
  }) => Promise<{ ok: boolean; message?: string }>;
  onLogActivity: (action: string, detail: string) => void;
}

const LANGUAGES = ['English', 'Hindi', 'English & Hindi', 'Marathi', 'Tamil', 'Bengali'];

export function PersonalInfoAndVerification({
  user,
  onUpdateProfile,
  onLogActivity,
}: PersonalInfoAndVerificationProps) {
  const [editingSection, setEditingSection] = useState<
    'identity' | 'location' | 'emergency' | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  // Section 1: Identity
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [dateOfBirth, setDateOfBirth] = useState(user.profile.dateOfBirth || '');
  const [gender, setGender] = useState(user.profile.gender || '');

  // Section 2: Location & Language
  const [city, setCity] = useState(user.profile.city || '');
  const [stateName, setStateName] = useState(user.profile.state || '');
  const [country, setCountry] = useState(user.profile.country || 'India');
  const [preferredLanguage, setPreferredLanguage] = useState(
    user.profile.preferredLanguage || 'English'
  );

  // Section 3: Emergency Contact & Bio
  const [emergencyContact, setEmergencyContact] = useState(
    user.profile.emergencyContact || ''
  );
  const [bio, setBio] = useState(user.profile.bio || '');

  useEffect(() => {
    setFullName(user.fullName || '');
    setPhone(user.phone || '');
    setDateOfBirth(user.profile.dateOfBirth || '');
    setGender(user.profile.gender || '');
    setCity(user.profile.city || '');
    setStateName(user.profile.state || '');
    setCountry(user.profile.country || 'India');
    setPreferredLanguage(user.profile.preferredLanguage || 'English');
    setEmergencyContact(user.profile.emergencyContact || '');
    setBio(user.profile.bio || '');
  }, [user]);

  const showFeedback = (ok: boolean, text: string) => {
    setToast({ ok, text });
    if (ok) {
      setTimeout(() => setToast(null), 3200);
    }
  };

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await onUpdateProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      profile: { dateOfBirth, gender },
    });
    setSaving(false);
    if (!res.ok) {
      showFeedback(false, res.message || 'Could not update personal details.');
      return;
    }
    setEditingSection(null);
    onLogActivity('Profile updated', 'Updated identity and contact details');
    showFeedback(true, 'Identity & contact details saved.');
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await onUpdateProfile({
      profile: {
        city: city.trim(),
        state: stateName.trim(),
        country: country.trim() || 'India',
        preferredLanguage,
      },
    });
    setSaving(false);
    if (!res.ok) {
      showFeedback(false, res.message || 'Could not update location.');
      return;
    }
    setEditingSection(null);
    onLogActivity('Profile updated', `Updated home base (${city || country})`);
    showFeedback(true, 'Location & language preferences saved.');
  };

  const handleSaveEmergency = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await onUpdateProfile({
      profile: {
        emergencyContact: emergencyContact.trim(),
        bio: bio.trim(),
      },
    });
    setSaving(false);
    if (!res.ok) {
      showFeedback(false, res.message || 'Could not update emergency details.');
      return;
    }
    setEditingSection(null);
    onLogActivity('Profile updated', 'Updated emergency contact & traveller note');
    showFeedback(true, 'Emergency contact & traveller summary saved.');
  };

  const verificationItems = [
    {
      label: 'Email',
      value: user.email,
      verified: user.isEmailVerified,
      statusLabel: user.isEmailVerified ? 'Verified' : 'Not verified',
      ctaHref: `/verify?channel=email&identifier=${encodeURIComponent(user.email)}`,
      ctaLabel: 'Verify now',
      icon: Mail,
    },
    {
      label: 'Phone',
      value: user.phone,
      verified: user.isPhoneVerified,
      statusLabel: user.isPhoneVerified ? 'Verified' : 'Not verified',
      ctaHref: `/verify?channel=phone&identifier=${encodeURIComponent(user.phone)}`,
      ctaLabel: 'Verify now',
      icon: Phone,
    },
    {
      label: 'Identity',
      value: user.profile.identityVerified
        ? 'Government ID confirmed'
        : 'Optional for faster hotel & trek check-in',
      verified: Boolean(user.profile.identityVerified),
      statusLabel: user.profile.identityVerified ? 'Verified' : 'Not verified',
      onAction: async () => {
        setSaving(true);
        const res = await onUpdateProfile({
          profile: { identityVerified: true },
        });
        setSaving(false);
        if (res.ok) {
          onLogActivity('Identity verified', 'Marked traveller ID check as ready');
          showFeedback(true, 'Identity check status updated.');
        }
      },
      ctaLabel: 'Verify now',
      icon: UserCheck,
    },
    {
      label: 'Emergency contact',
      value: user.profile.emergencyContact?.trim() || 'Not added yet',
      verified: Boolean(user.profile.emergencyContact?.trim()),
      statusLabel: user.profile.emergencyContact?.trim() ? 'Added' : 'Missing',
      onAction: () => setEditingSection('emergency'),
      ctaLabel: user.profile.emergencyContact?.trim() ? 'Update' : 'Add now',
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role={toast.ok ? 'status' : 'alert'}
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            toast.ok
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
              : 'bg-red-500/10 border-red-500/35 text-red-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
            <span>{toast.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-current/70 hover:text-current"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Inline-Editable Personal Info Cards */}
        <div className="xl:col-span-7 space-y-5">
          {/* Card 1: Identity & Contact */}
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-body)' }}
                  className="text-base font-semibold text-white normal-case tracking-normal"
                >
                  Identity &amp; Contact
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Used on booking vouchers and operator check-in manifests.
                </p>
              </div>
              {editingSection !== 'identity' && (
                <button
                  type="button"
                  onClick={() => setEditingSection('identity')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#00AEEF]/45 text-xs font-medium text-[#CBD5E1] hover:text-white transition-colors"
                >
                  <Edit3 size={13} aria-hidden="true" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {editingSection === 'identity' ? (
              <form onSubmit={handleSaveIdentity} className="pt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">
                      Gender (Optional)
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    >
                      <option value="">Prefer not to say</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingSection(null)}
                    className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-[#CBD5E1]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                  >
                    {saving && <Loader2 size={13} className="animate-spin" />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <dt className="text-[#94A3B8]">Full Name</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">{user.fullName}</dd>
                </div>
                <div>
                  <dt className="text-[#94A3B8]">Email Address</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white truncate">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-[#94A3B8]">Phone Number</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">{user.phone}</dd>
                </div>
                <div>
                  <dt className="text-[#94A3B8]">Date of Birth · Gender</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">
                    {user.profile.dateOfBirth || 'Not set'}
                    {user.profile.gender ? ` · ${user.profile.gender}` : ''}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Card 2: Location & Language */}
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Globe size={16} className="text-[#00AEEF]" aria-hidden="true" />
                <div>
                  <h2
                    style={{ fontFamily: 'var(--font-body)' }}
                    className="text-base font-semibold text-white normal-case tracking-normal"
                  >
                    Location &amp; Language
                  </h2>
                </div>
              </div>
              {editingSection !== 'location' && (
                <button
                  type="button"
                  onClick={() => setEditingSection('location')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#00AEEF]/45 text-xs font-medium text-[#CBD5E1] hover:text-white transition-colors"
                >
                  <Edit3 size={13} aria-hidden="true" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {editingSection === 'location' ? (
              <form onSubmit={handleSaveLocation} className="pt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">State</label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Delhi"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">Country</label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">Preferred Language</label>
                    <select
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingSection(null)}
                    className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-[#CBD5E1]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                  >
                    {saving && <Loader2 size={13} className="animate-spin" />}
                    <span>Save Location</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <dt className="text-[#94A3B8]">Home Base</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">
                    {[user.profile.city, user.profile.state, user.profile.country]
                      .filter(Boolean)
                      .join(', ') || 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#94A3B8]">Preferred Language</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">
                    {user.profile.preferredLanguage || 'English'}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Card 3: Emergency Contact & Traveller Bio */}
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-body)' }}
                  className="text-base font-semibold text-white normal-case tracking-normal"
                >
                  Emergency Contact &amp; Traveller Note
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Only shared with certified adventure operators when required for safety.
                </p>
              </div>
              {editingSection !== 'emergency' && (
                <button
                  type="button"
                  onClick={() => setEditingSection('emergency')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#00AEEF]/45 text-xs font-medium text-[#CBD5E1] hover:text-white transition-colors"
                >
                  <Edit3 size={13} aria-hidden="true" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {editingSection === 'emergency' ? (
              <form onSubmit={handleSaveEmergency} className="pt-4 space-y-4">
                <div>
                  <label className="block text-xs text-[#94A3B8] mb-1">
                    Emergency Contact Number
                  </label>
                  <input
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="+91 98111 22334"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#94A3B8] mb-1">
                    Traveller Bio / Preferences Note
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Himalayan trails, river rapids & slow heritage stays."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingSection(null)}
                    className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-[#CBD5E1]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                  >
                    {saving && <Loader2 size={13} className="animate-spin" />}
                    <span>Save Details</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="pt-4 space-y-3 text-xs">
                <div>
                  <dt className="text-[#94A3B8]">Emergency Contact</dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">
                    {user.profile.emergencyContact || 'Not added yet'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#94A3B8]">Traveller Note</dt>
                  <dd className="mt-0.5 text-sm text-[#CBD5E1]">
                    {user.profile.bio || 'No note added yet.'}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </div>

        {/* Right: Verification Center */}
        <section className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-5">
          <div className="pb-3.5 border-b border-white/10 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00AEEF]/12 border border-[#00AEEF]/25 text-[#38BDF8] flex items-center justify-center shrink-0">
              <ShieldCheck size={17} aria-hidden="true" />
            </div>
            <div>
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Verification Center
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">
                Verified contact details unlock instant booking vouchers, faster hotel check-ins, and account recovery protection.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {verificationItems.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-[#010611]/55 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <IconComp
                      size={16}
                      className={
                        item.verified
                          ? 'text-emerald-400 shrink-0 mt-0.5'
                          : 'text-[#94A3B8] shrink-0 mt-0.5'
                      }
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">
                          {item.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            item.verified
                              ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
                              : 'bg-amber-500/10 text-amber-200 border-amber-400/30'
                          }`}
                        >
                          {item.verified ? '✓ ' : ''}
                          {item.statusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#94A3B8] truncate mt-0.5">
                        {item.value}
                      </p>
                    </div>
                  </div>

                  {!item.verified && item.ctaHref && (
                    <Link
                      href={item.ctaHref}
                      className="px-3 py-1.5 rounded-lg bg-[#00AEEF]/14 hover:bg-[#00AEEF]/24 border border-[#00AEEF]/35 text-[11px] font-semibold text-[#38BDF8] shrink-0 transition-colors"
                    >
                      {item.ctaLabel}
                    </Link>
                  )}

                  {!item.verified && item.onAction && (
                    <button
                      type="button"
                      onClick={item.onAction}
                      className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/15 text-[11px] font-semibold text-white shrink-0 transition-colors"
                    >
                      {item.ctaLabel}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
