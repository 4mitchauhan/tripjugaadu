'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getPasswordChecks, isStrongPassword } from '@/lib/auth/validation';
import { OTPVerification } from './OTPVerification';

interface PasswordResetFlowProps {
  initialResetToken?: string;
}

export function PasswordResetFlow({ initialResetToken = '' }: PasswordResetFlowProps) {
  const { forgotPassword, sendOtp, verifyOtp, resetPassword } = useAuth();

  const [stage, setStage] = useState<'request' | 'verify' | 'new_password' | 'done'>(
    initialResetToken ? 'new_password' : 'request'
  );

  const [identifier, setIdentifier] = useState('');
  const [devOtpPreview, setDevOtpPreview] = useState<string | undefined>();
  const [resetToken, setResetToken] = useState(initialResetToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const pwChecks = getPasswordChecks(newPassword);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Enter your registered email address or mobile number.');
      return;
    }

    setIsSubmitting(true);
    const res = await forgotPassword(identifier.trim());
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Unable to send reset code.');
      return;
    }

    setInfoMsg(
      res.message ||
        'If an account matches that email or mobile number, a 6-digit verification code has been sent.'
    );
    setDevOtpPreview(res.devOtpPreview);
    setStage('verify');
  };

  const handleOtpVerify = async (code: string) => {
    setErrorMsg('');
    setIsSubmitting(true);
    const res = await verifyOtp({
      identifier: identifier.trim(),
      code,
      purpose: 'reset',
    });
    setIsSubmitting(false);

    if (!res.ok || !res.resetToken) {
      setErrorMsg(res.message || 'Verification failed or expired.');
      return;
    }

    setResetToken(res.resetToken);
    setStage('new_password');
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isStrongPassword(newPassword)) {
      setErrorMsg('Password must meet all 4 security rules below.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setIsSubmitting(true);
    const res = await resetPassword({ resetToken, newPassword });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Reset link or token is invalid or expired.');
      return;
    }

    setStage('done');
  };

  return (
    <div className="space-y-6">
      {stage === 'request' && (
        <form onSubmit={handleRequestSubmit} className="space-y-5">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-2xl font-bold text-white"
            >
              Reset your password
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Enter your email or mobile number. We will send a 6-digit verification code if an account matches.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 flex items-start gap-2.5 text-xs text-red-200"
            >
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reset-identifier"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
            >
              Email Address or Mobile Number
            </label>
            <input
              id="reset-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="amit@tripjugaadu.com"
              className="w-full px-4 py-3 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Sending Code...' : 'Send Reset Verification Code'}</span>
            {!isSubmitting && <ArrowRight size={15} aria-hidden="true" />}
          </button>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-white"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to sign in</span>
          </Link>
        </form>
      )}

      {stage === 'verify' && (
        <div className="space-y-4">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-2xl font-bold text-white"
            >
              Verify reset request
            </h2>
            {infoMsg && <p className="mt-1 text-xs text-[#94A3B8]">{infoMsg}</p>}
          </div>

          <OTPVerification
            identifier={identifier}
            purposeLabel="Enter the reset code for"
            initialDevOtp={devOtpPreview}
            isSubmitting={isSubmitting}
            error={errorMsg}
            onVerify={handleOtpVerify}
            onResend={async () => sendOtp({ identifier: identifier.trim(), purpose: 'reset' })}
            onChangeIdentifier={() => {
              setStage('request');
              setErrorMsg('');
            }}
          />
        </div>
      )}

      {stage === 'new_password' && (
        <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-2xl font-bold text-white"
            >
              Create a new password
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Saving a new password will sign out active sessions for your security.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 flex items-start gap-2.5 text-xs text-red-200"
            >
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p>{errorMsg}</p>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setStage('request');
                  }}
                  className="mt-1 text-[#38BDF8] font-semibold hover:underline"
                >
                  Start a new reset request
                </button>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="new-pw"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-pw"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new strong password"
                className="w-full px-4 py-3 pr-11 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-new-pw"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-new-pw"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-4 py-3 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-3 rounded-xl bg-[#010611]/70 border border-white/10 text-[11px]">
            {[
              { ok: pwChecks.minLength, label: '8+ characters' },
              { ok: pwChecks.hasUppercase, label: '1 uppercase letter' },
              { ok: pwChecks.hasLowercase, label: '1 lowercase letter' },
              { ok: pwChecks.hasNumber, label: '1 numeric digit' },
            ].map((rule) => (
              <div
                key={rule.label}
                className={`flex items-center gap-1.5 ${
                  rule.ok ? 'text-[#14B8A6]' : 'text-[#94A3B8]'
                }`}
              >
                <Check size={12} aria-hidden="true" />
                <span>{rule.label}</span>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Updating Password...' : 'Save New Password'}</span>
          </button>
        </form>
      )}

      {stage === 'done' && (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 size={26} />
          </div>
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-xl font-bold text-white"
            >
              Password updated successfully
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              You can now sign in with your new credentials.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] font-bold text-sm transition-all"
          >
            <span>Return to Sign In</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
