'use client';

import React from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { SignupForm } from '@/components/auth/SignupForm';

export default function SignupPage() {
  return (
    <AuthLayout
      badge="New Traveller Account"
      title="Plan Deeper. Travel Smarter."
      subtitle="Create one TripJugaadu account for stays, certified outdoor expeditions, and custom day-by-day itineraries."
      image="https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=80"
      locationCaption="Pangong Pass • Ladakh"
    >
      <SignupForm />
    </AuthLayout>
  );
}
