'use client';

import React from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PasswordResetFlow } from '@/components/auth/PasswordResetFlow';

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      badge="Account Recovery"
      title="Recover Your Traveller Access"
      subtitle="Reset your password safely using 6-digit OTP verification and return right to your trips."
    >
      <PasswordResetFlow />
    </AuthLayout>
  );
}
