'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { OTPVerification } from '@/components/auth/OTPVerification';
import { OtpPurpose } from '@/lib/auth/types';

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, pendingOtpTarget, sendOtp, verifyOtp } = useAuth();

  const initialChannel = searchParams?.get('channel') === 'email' ? 'email' : 'phone';
  const defaultIdentifier =
    searchParams?.get('identifier') ||
    pendingOtpTarget?.identifier ||
    (initialChannel === 'email' ? user?.email : user?.phone) ||
    '';
  const purpose: OtpPurpose =
    (searchParams?.get('purpose') as OtpPurpose) ||
    pendingOtpTarget?.purpose ||
    (initialChannel === 'email' ? 'verify_email' : 'verify_phone');

  const [identifier, setIdentifier] = useState(defaultIdentifier);
  const [editingId, setEditingId] = useState(!defaultIdentifier);
  const [devOtp, setDevOtp] = useState<string | undefined>(pendingOtpTarget?.devOtpPreview);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [verifiedDone, setVerifiedDone] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!identifier.trim()) {
      setErrorMsg('Enter an email address or mobile number to verify.');
      return;
    }
    setIsSubmitting(true);
    const res = await sendOtp({ identifier: identifier.trim(), purpose });
    setIsSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.message || 'Unable to send OTP.');
      return;
    }
    setDevOtp(res.devOtpPreview);
    setEditingId(false);
  };

  const handleVerify = async (code: string) => {
    setErrorMsg('');
    setIsSubmitting(true);
    const res = await verifyOtp({ identifier: identifier.trim(), code, purpose });
    setIsSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.message || 'Incorrect verification code.');
      return;
    }
    setVerifiedDone(true);
  };

  if (verifiedDone) {
    return (
      <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 size={26} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Account contact verified</h2>
          <p className="mt-1 text-xs text-[#CBD5E1]">
            <strong className="text-white">{identifier}</strong> is now confirmed on your TripJugaadu account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push(user ? '/dashboard' : '/login')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] font-bold text-sm"
        >
          <span>{user ? 'Go to Dashboard' : 'Continue to Sign In'}</span>
          <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  if (editingId) {
    return (
      <form onSubmit={handleRequestCode} className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white">Verify your email or phone</h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Enter the contact address you want to confirm with a 6-digit code.
          </p>
        </div>

        {errorMsg && (
          <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
            {errorMsg}
          </p>
        )}

        <input
          type="text"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="amit@tripjugaadu.com or +91 98765 43210"
          className="w-full px-4 py-3 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] font-bold text-sm"
        >
          {isSubmitting ? 'Sending Code...' : 'Send 6-Digit Code'}
        </button>

        <Link href="/dashboard" className="block text-center text-xs text-[#94A3B8] hover:text-white">
          Return to Dashboard
        </Link>
      </form>
    );
  }

  return (
    <OTPVerification
      identifier={identifier}
      initialDevOtp={devOtp}
      isSubmitting={isSubmitting}
      error={errorMsg}
      onVerify={handleVerify}
      onResend={async () => sendOtp({ identifier: identifier.trim(), purpose })}
      onChangeIdentifier={() => setEditingId(true)}
    />
  );
}

export default function VerifyPage() {
  return (
    <AuthLayout
      badge="Account Verification"
      title="Confirm Your Contact Details"
      subtitle="Verify your email or mobile number to unlock booking vouchers and instant trip alerts."
    >
      <Suspense fallback={<div className="py-12 text-center text-sm text-[#94A3B8]">Loading verification...</div>}>
        <VerifyContent />
      </Suspense>
    </AuthLayout>
  );
}
