'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ActivityPreferenceOption, TravelStyleOption } from '@/lib/auth/types';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PreferenceSelector } from '@/components/auth/PreferenceSelector';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isLoading, updateProfile } = useAuth();

  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [country, setCountry] = useState('India');
  const [selectedActivities, setSelectedActivities] = useState<ActivityPreferenceOption[]>([
    'Adventure',
    'Mountains',
  ]);
  const [selectedStyles, setSelectedStyles] = useState<TravelStyleOption[]>(['Adventure']);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login?redirect=/onboarding');
      return;
    }
    if (user) {
      setCity(user.profile.city || '');
      setStateName(user.profile.state || '');
      setCountry(user.profile.country || 'India');
      if (user.preferences.preferredActivities.length > 0) {
        setSelectedActivities(user.preferences.preferredActivities);
      }
      if (user.preferences.travelStyles.length > 0) {
        setSelectedStyles(user.preferences.travelStyles);
      }
    }
  }, [user, isLoading, router]);

  const handleSave = async (skip = false) => {
    setSaving(true);
    await updateProfile({
      onboardingCompleted: true,
      ...(skip
        ? {}
        : {
            profile: { city, state: stateName, country },
            preferences: {
              preferredActivities: selectedActivities,
              travelStyles: selectedStyles,
            },
          }),
    });
    setSaving(false);
    router.push('/dashboard');
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center text-sm text-[#94A3B8]">
        Loading your preferences...
      </div>
    );
  }

  return (
    <AuthLayout
      badge="Personalize Your Journey"
      title={`Welcome, ${user.firstName}`}
      subtitle="Tell us how you like to explore India so your dashboard highlights stays and trails tailored to you."
      image="https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?auto=format&fit=crop&w=1200&q=80"
      locationCaption="Rishikesh • Uttarakhand"
    >
      <div className="space-y-6">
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

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="text-xs font-medium text-[#94A3B8] hover:text-white"
          >
            Skip for now
          </button>

          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm inline-flex items-center gap-2 transition-all"
          >
            {saving && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            <span>{saving ? 'Saving...' : 'Save & Enter Dashboard'}</span>
            {!saving && <ArrowRight size={15} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
