'use client';

import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { PublicUser } from '@/lib/auth/types';
import {
  ProfileStrengthReport,
  TravelerPassportStats,
} from '@/lib/auth/profileMetrics';

export type ProfileSectionTab =
  | 'overview'
  | 'personal'
  | 'preferences'
  | 'payments'
  | 'reviews'
  | 'security'
  | 'support';

interface ProfileHeaderProps {
  user: PublicUser;
  passport: TravelerPassportStats;
  strength: ProfileStrengthReport;
  activeTab: ProfileSectionTab;
  onSelectTab: (tab: ProfileSectionTab) => void;
  onAvatarUpload: (dataUrl: string) => Promise<void>;
}

const SECTION_TABS: { id: ProfileSectionTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'personal', label: 'Personal & Verification' },
  { id: 'preferences', label: 'Travel Preferences' },
  { id: 'payments', label: 'Wallet & Payments' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'security', label: 'Security & Activity' },
  { id: 'support', label: 'Help & Support' },
];

async function resizeImageToAvatar(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported image format.'));
    el.src = rawUrl;
  });

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;

  const minSide = Math.min(img.width, img.height);
  const sx = (img.width - minSide) / 2;
  const sy = (img.height - minSide) / 2;
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export function ProfileHeader({
  user,
  passport,
  strength,
  activeTab,
  onSelectTab,
  onAvatarUpload,
}: ProfileHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const initials = `${user.firstName?.[0] || 'T'}${user.lastName?.[0] || ''}`.toUpperCase();
  const memberYear = (() => {
    const d = new Date(user.createdAt);
    return Number.isNaN(d.getTime()) ? '2026' : String(d.getFullYear());
  })();
  const locationLabel = [user.profile.city, user.profile.country]
    .filter(Boolean)
    .join(', ');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, or WebP image.');
      return;
    }
    setUploading(true);
    try {
      const resized = await resizeImageToAvatar(file);
      await onAvatarUpload(resized);
    } catch {
      setUploadError('Could not process that image. Please try another file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCompleteCta = () => {
    if (strength.targetSection === 'verification' || strength.targetSection === 'personal') {
      onSelectTab('personal');
    } else {
      onSelectTab('preferences');
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 overflow-hidden">
      {/* Primary Account Header */}
      <div className="p-6 sm:p-7 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
          {/* Avatar + Hover Upload Trigger */}
          <div className="relative shrink-0 self-start sm:self-auto">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload profile photo"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              aria-label="Change profile photo"
              className="group relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-0.5 bg-gradient-to-br from-[#00AEEF]/70 via-[#38BDF8]/30 to-white/15 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]"
            >
              <span className="w-full h-full rounded-full overflow-hidden bg-[#010611] flex items-center justify-center">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-[#38BDF8]">{initials}</span>
                )}
              </span>

              <span className="absolute inset-0 rounded-full bg-[#010611]/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-white">
                {uploading ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Camera size={16} aria-hidden="true" />
                )}
                <span>{uploading ? 'Saving' : 'Change'}</span>
              </span>
            </button>

            {(user.isEmailVerified || user.isPhoneVerified) && (
              <span
                title="Verified TripJugaadu account"
                className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#010611] border border-emerald-400/50 text-emerald-400 flex items-center justify-center shadow-sm"
              >
                <ShieldCheck size={14} aria-hidden="true" />
              </span>
            )}
          </div>

          {/* Identity & Metadata */}
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-2xl sm:text-3xl font-bold text-white normal-case tracking-tight truncate"
              >
                {user.fullName}
              </h1>
              {user.isEmailVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 size={11} aria-hidden="true" />
                  <span>Verified</span>
                </span>
              )}
            </div>

            <p className="text-sm text-[#CBD5E1]">
              Travel {passport.tier} · TripJugaadu Member
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-[#94A3B8]">
              {locationLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#00AEEF]" aria-hidden="true" />
                  <span>{locationLabel}</span>
                </span>
              )}
              <span>Member since {memberYear}</span>
              <span>
                {passport.completedTrips} {passport.completedTrips === 1 ? 'trip' : 'trips'} completed
              </span>
              <span>
                {passport.destinationsExplored}{' '}
                {passport.destinationsExplored === 1 ? 'destination' : 'destinations'} explored
              </span>
            </div>

            {uploadError && (
              <p className="text-xs text-red-300 pt-1">{uploadError}</p>
            )}
          </div>
        </div>

        {/* Profile Strength Widget */}
        <div className="xl:w-80 shrink-0 rounded-xl border border-white/10 bg-[#010611]/65 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              Profile strength — {strength.percentage}%
            </span>
            <span className="text-[#94A3B8] tabular-nums">
              {strength.completedChecks}/{strength.totalChecks}
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={strength.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Profile completion strength"
            className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden"
          >
            <div
              style={{ width: `${strength.percentage}%` }}
              className={`h-full rounded-full transition-all duration-500 ${
                strength.percentage === 100 ? 'bg-[#14B8A6]' : 'bg-[#00AEEF]'
              }`}
            />
          </div>

          <p className="text-xs text-[#94A3B8] leading-relaxed">
            {strength.missingHint}
          </p>

          {strength.percentage < 100 && (
            <button
              type="button"
              onClick={handleCompleteCta}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors"
            >
              <span>Complete Profile</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Secondary Contextual Navigation Strip */}
      <div className="border-t border-white/10 bg-[#010611]/45 px-4 sm:px-6 overflow-x-auto">
        <div
          role="tablist"
          aria-label="Profile command center sections"
          className="flex items-center gap-1 min-w-max py-2"
        >
          {SECTION_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectTab(tab.id)}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#00AEEF]/14 text-white border border-[#00AEEF]/35'
                    : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
