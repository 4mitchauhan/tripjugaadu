'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface OTPVerificationProps {
  identifier: string;
  purposeLabel?: string;
  initialDevOtp?: string;
  isSubmitting?: boolean;
  error?: string;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<{ ok: boolean; devOtpPreview?: string; message?: string }>;
  onChangeIdentifier?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
}

export function OTPVerification({
  identifier,
  purposeLabel = 'We sent a 6-digit verification code to',
  initialDevOtp,
  isSubmitting = false,
  error = '',
  onVerify,
  onResend,
  onChangeIdentifier,
  onSkip,
  skipLabel = 'Skip verification for now',
}: OTPVerificationProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [cooldownSec, setCooldownSec] = useState(30);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [devOtp, setDevOtp] = useState<string | undefined>(initialDevOtp);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setDevOtp(initialDevOtp);
  }, [initialDevOtp]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = setTimeout(() => setCooldownSec((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldownSec]);

  const code = digits.join('');

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/[^0-9]/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const next = [...digits];
      clean
        .slice(0, 6)
        .split('')
        .forEach((char, offset) => {
          if (idx + offset < 6) next[idx + offset] = char;
        });
      setDigits(next);
      const focusIdx = Math.min(5, idx + clean.length);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6 || isSubmitting) return;
    await onVerify(code);
  };

  const handleResendClick = async () => {
    if (cooldownSec > 0 || resending) return;
    setResending(true);
    setResendMsg('');
    const res = await onResend();
    setResending(false);
    if (res.ok) {
      setCooldownSec(30);
      setResendMsg('Fresh 6-digit code sent.');
      if (res.devOtpPreview) setDevOtp(res.devOtpPreview);
    } else if (res.message) {
      setResendMsg(res.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="p-4 rounded-2xl bg-[#071B3A]/65 border border-white/10">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-[#CBD5E1] leading-relaxed">
            <span>{purposeLabel} </span>
            <strong className="text-white font-semibold">{identifier}</strong>
            {onChangeIdentifier && (
              <button
                type="button"
                onClick={onChangeIdentifier}
                className="ml-2 text-[#38BDF8] hover:underline font-medium"
              >
                Change
              </button>
            )}
          </div>
        </div>

        {devOtp && (
          <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#94A3B8]">Local Dev OTP Preview:</span>
            <button
              type="button"
              onClick={() => setDigits(devOtp.slice(0, 6).split(''))}
              className="px-2.5 py-1 rounded-md bg-[#00AEEF]/15 border border-[#00AEEF]/40 font-mono font-bold text-[#38BDF8] hover:bg-[#00AEEF]/25 transition-colors"
              title="Click to autofill OTP"
            >
              {devOtp} (Autofill)
            </button>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 flex items-start gap-2.5 text-xs text-red-200"
        >
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {resendMsg && !error && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-200"
        >
          <CheckCircle2 size={15} className="text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{resendMsg}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#CBD5E1] mb-3">
          Enter 6-Digit Verification Code
        </label>
        <div className="grid grid-cols-6 gap-2 sm:gap-3">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
              maxLength={6}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              aria-label={`Verification digit ${idx + 1}`}
              className="h-12 sm:h-14 w-full text-center text-lg sm:text-xl font-bold font-mono rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/30 text-white outline-none transition-all"
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={handleResendClick}
          disabled={cooldownSec > 0 || resending}
          className="inline-flex items-center gap-1.5 font-medium text-[#38BDF8] hover:text-white disabled:text-[#64748B] disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw size={13} className={resending ? 'animate-spin' : ''} aria-hidden="true" />
          <span>
            {cooldownSec > 0
              ? `Resend code in ${cooldownSec}s`
              : resending
              ? 'Sending...'
              : 'Resend OTP'}
          </span>
        </button>
        <span className="text-[#94A3B8]">Valid for 5 minutes</span>
      </div>

      <button
        type="submit"
        disabled={code.length < 6 || isSubmitting}
        className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 disabled:cursor-not-allowed text-[#010611] font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all"
      >
        {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
        <span>{isSubmitting ? 'Verifying...' : 'Verify & Continue'}</span>
      </button>

      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="w-full py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-colors"
        >
          {skipLabel}
        </button>
      )}
    </form>
  );
}
