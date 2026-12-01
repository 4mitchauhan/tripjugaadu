'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PasswordResetFlow } from '@/components/auth/PasswordResetFlow';

function ResetContent() {
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';
  return <PasswordResetFlow initialResetToken={token} />;
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      badge="Password Reset"
      title="Set a Fresh Password"
      subtitle="Choose a strong password to protect your upcoming bookings and itineraries."
    >
      <Suspense fallback={<div className="py-12 text-center text-sm text-[#94A3B8]">Loading reset form...</div>}>
        <ResetContent />
      </Suspense>
    </AuthLayout>
  );
}
