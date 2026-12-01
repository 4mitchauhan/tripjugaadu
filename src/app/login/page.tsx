'use client';

import React, { Suspense } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <AuthLayout
      badge="Traveller Sign In"
      title="Your Next Indian Journey Starts Here"
      subtitle="Pick up saved itineraries, download confirmed adventure tickets, and organize every stop across India."
      image="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80"
      locationCaption="Garhwal Himalaya • Uttarakhand"
    >
      <Suspense fallback={<div className="py-12 text-center text-sm text-[#94A3B8]">Loading sign in...</div>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
