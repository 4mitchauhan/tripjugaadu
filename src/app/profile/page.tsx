'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useAccountData } from '@/context/AccountDataContext';
import {
  computeProfileStrength,
  computeTravelPassport,
} from '@/lib/auth/profileMetrics';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { ProfileSkeleton } from '@/components/dashboard/States';
import {
  ProfileHeader,
  ProfileSectionTab,
} from '@/components/profile/ProfileHeader';
import { TravelPassportCard } from '@/components/profile/TravelPassportCard';
import { ProfileOverviewSection } from '@/components/profile/ProfileOverviewSection';
import { PersonalInfoAndVerification } from '@/components/profile/PersonalInfoAndVerification';
import { TravelPreferencesPanel } from '@/components/profile/TravelPreferencesPanel';
import { PaymentsAndWalletSection } from '@/components/profile/PaymentsAndWalletSection';
import { ReviewsSection } from '@/components/profile/ReviewsSection';
import { SecurityAndActivitySection } from '@/components/profile/SecurityAndActivitySection';
import { SupportSection } from '@/components/profile/SupportSection';

const VALID_TABS: ProfileSectionTab[] = [
  'overview',
  'personal',
  'preferences',
  'payments',
  'reviews',
  'security',
  'support',
];

function ProfileCenterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, updateProfile } = useAuth();
  const { trips, bookings, wishlist, reviews, isHydrated, logActivity } =
    useAccountData();

  const urlTab = (searchParams?.get('tab') || 'overview') as ProfileSectionTab;
  const initialTab = VALID_TABS.includes(urlTab) ? urlTab : 'overview';
  const [activeTab, setActiveTab] = useState<ProfileSectionTab>(initialTab);

  useEffect(() => {
    if (VALID_TABS.includes(urlTab)) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  const handleSelectTab = (tab: ProfileSectionTab) => {
    setActiveTab(tab);
    const nextUrl = tab === 'overview' ? '/profile' : `/profile?tab=${tab}`;
    router.replace(nextUrl, { scroll: false });
  };

  const passport = useMemo(() => {
    if (!user) return null;
    return computeTravelPassport(user, trips, bookings, wishlist, reviews);
  }, [user, trips, bookings, wishlist, reviews]);

  const strength = useMemo(() => {
    if (!user) return null;
    return computeProfileStrength(user);
  }, [user]);

  if (!user || !passport || !strength || !isHydrated) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-6">
      <ProfileHeader
        user={user}
        passport={passport}
        strength={strength}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onAvatarUpload={async (dataUrl) => {
          await updateProfile({ avatarUrl: dataUrl });
          logActivity('Profile photo updated', 'Updated TripJugaadu avatar', 'profile');
        }}
      />

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <TravelPassportCard user={user} passport={passport} />
          <ProfileOverviewSection user={user} passport={passport} />
        </div>
      )}

      {activeTab === 'personal' && (
        <PersonalInfoAndVerification
          user={user}
          onUpdateProfile={updateProfile}
          onLogActivity={(action, detail) => logActivity(action, detail, 'profile')}
        />
      )}

      {activeTab === 'preferences' && (
        <TravelPreferencesPanel
          user={user}
          onSavePreferences={(prefs) => updateProfile({ preferences: prefs })}
          onLogActivity={(action, detail) => logActivity(action, detail, 'profile')}
        />
      )}

      {activeTab === 'payments' && <PaymentsAndWalletSection />}

      {activeTab === 'reviews' && <ReviewsSection />}

      {activeTab === 'security' && <SecurityAndActivitySection />}

      {activeTab === 'support' && <SupportSection />}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <DashboardShell>
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileCenterContent />
      </Suspense>
    </DashboardShell>
  );
}
