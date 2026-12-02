'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Mail,
  Phone,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { OTPVerification } from './OTPVerification';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams?.get('redirect') || '/dashboard';

  const { login, sendOtp, verifyOtp } = useAuth();

  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  const [identifier, setIdentifier] = useState('amit@tripjugaadu.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [phoneInput, setPhoneInput] = useState('+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpPreview, setDevOtpPreview] = useState<string | undefined>();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorCode, setErrorCode] = useState<string | undefined>();
  const [oauthNotice, setOauthNotice] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setErrorCode(undefined);
    setOauthNotice('');

    if (!identifier.trim() || !password) {
      setErrorMsg('Please enter your email or mobile number and password.');
      return;
    }

    setIsSubmitting(true);
    const res = await login({
      identifier: identifier.trim(),
      password,
      rememberMe,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorCode(res.code);
      setErrorMsg(res.message || 'Sign in failed.');
      return;
    }

    setSuccessMsg('Welcome back! Redirecting to your travel command center...');
    router.push(redirectTarget);
  };

  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setOauthNotice('');

    if (!phoneInput.trim()) {
      setErrorMsg('Enter your registered mobile number or email.');
      return;
    }

    setIsSubmitting(true);
    const res = await sendOtp({ identifier: phoneInput.trim(), purpose: 'login' });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Unable to send OTP.');
      return;
    }

    setDevOtpPreview(res.devOtpPreview);
    setOtpSent(true);
  };

  const handleVerifyLoginOtp = async (code: string) => {
    setErrorMsg('');
    setIsSubmitting(true);
    const res = await verifyOtp({
      identifier: phoneInput.trim(),
      code,
      purpose: 'login',
      rememberMe,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Invalid verification code.');
      return;
    }

    setSuccessMsg('OTP verified! Opening your dashboard...');
    router.push(redirectTarget);
  };

  const handleOAuthClick = (provider: 'Google' | 'Apple') => {
    setErrorMsg('');
    setOauthNotice(
      `${provider} Single Sign-On requires live OAuth client keys in production. Sign in below using email/password or Mobile OTP.`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2
          style={{ fontFamily: 'var(--font-body)' }}
          className="text-2xl font-bold text-white tracking-tight"
        >
          Welcome back, traveller.
        </h2>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Your next adventure is waiting. Sign in to manage trips, tickets, and plans.
        </p>
      </div>

      {/* Method Switcher: Email/Password vs Mobile OTP */}
      <div
        role="tablist"
        aria-label="Authentication method"
        className="grid grid-cols-2 p-1 rounded-xl bg-[#010611] border border-white/10"
      >
        <button
          type="button"
          role="tab"
          aria-selected={authMethod === 'password'}
          onClick={() => {
            setAuthMethod('password');
            setErrorMsg('');
            setOauthNotice('');
          }}
          className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            authMethod === 'password'
              ? 'bg-[#071B3A] text-white border border-[#00AEEF]/35 shadow-sm'
              : 'text-[#94A3B8] hover:text-white'
          }`}
        >
          <Mail size={14} aria-hidden="true" />
          <span>Email &amp; Password</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={authMethod === 'otp'}
          onClick={() => {
            setAuthMethod('otp');
            setErrorMsg('');
            setOauthNotice('');
          }}
          className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            authMethod === 'otp'
              ? 'bg-[#071B3A] text-white border border-[#00AEEF]/35 shadow-sm'
              : 'text-[#94A3B8] hover:text-white'
          }`}
        >
          <Phone size={14} aria-hidden="true" />
          <span>Email / Mobile OTP</span>
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 flex items-start gap-2.5 text-xs text-red-200"
        >
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p>{errorMsg}</p>
            {errorCode === 'ACCOUNT_NOT_FOUND' && (
              <Link href="/signup" className="text-[#38BDF8] font-semibold hover:underline block">
                Create a TripJugaadu account →
              </Link>
            )}
          </div>
        </div>
      )}

      {oauthNotice && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-[#00AEEF]/10 border border-[#00AEEF]/35 flex items-start gap-2.5 text-xs text-[#E2E8F0]"
        >
          <Info size={16} className="text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{oauthNotice}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 flex items-center gap-2 text-xs text-emerald-200"
        >
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {authMethod === 'password' ? (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
            >
              Email or Mobile Number
            </label>
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="amit@tripjugaadu.com or +91 98765 43210"
              className="w-full px-4 py-3 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/25 text-sm text-white outline-none transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1]"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#38BDF8] hover:text-white transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pr-11 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/25 text-sm text-white outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white p-1"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-white/25 bg-[#010611] accent-[#00AEEF]"
              />
              <span>Remember me for 30 days</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setIdentifier('amit@tripjugaadu.com');
                setPassword('password123');
                setErrorMsg('');
              }}
              className="text-[#94A3B8] hover:text-[#38BDF8] transition-colors"
            >
              Use demo traveller
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all"
          >
            {isSubmitting ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>{isSubmitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
            {!isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
          </button>
        </form>
      ) : !otpSent ? (
        <form onSubmit={handleSendLoginOtp} className="space-y-4">
          <div>
            <label
              htmlFor="login-phone-otp"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
            >
              Registered Email or Mobile Number
            </label>
            <input
              id="login-phone-otp"
              type="text"
              autoComplete="username"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="amit@tripjugaadu.com or +91 98765 43210"
              className="w-full px-4 py-3 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/25 text-sm text-white outline-none transition-all"
            />
            <p className="mt-1.5 text-[11px] text-[#94A3B8]">
              Enter your email for a Resend OTP or mobile: <code className="text-[#CBD5E1]">+91 98765 43210</code>
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/25 bg-[#010611] accent-[#00AEEF]"
            />
            <span>Keep me signed in across sessions</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Sending OTP...' : 'Send 6-Digit Login OTP'}</span>
          </button>
        </form>
      ) : (
        <OTPVerification
          identifier={phoneInput}
          purposeLabel="Enter the 6-digit login code sent to"
          initialDevOtp={devOtpPreview}
          isSubmitting={isSubmitting}
          error={errorMsg}
          onVerify={handleVerifyLoginOtp}
          onResend={async () => sendOtp({ identifier: phoneInput.trim(), purpose: 'login' })}
          onChangeIdentifier={() => {
            setOtpSent(false);
            setErrorMsg('');
          }}
        />
      )}

      {/* Social OAuth Options */}
      <div className="space-y-3">
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-white/10" />
          <span className="px-3 text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">
            Or continue with
          </span>
          <div className="flex-grow border-t border-white/10" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleOAuthClick('Google')}
            className="py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all"
          >
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => handleOAuthClick('Apple')}
            className="py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all"
          >
            <span>Apple</span>
          </button>
        </div>
      </div>

      <div className="text-center space-y-2 pt-1">
        <p className="text-xs text-[#94A3B8]">
          New to TripJugaadu?{' '}
          <Link href="/signup" className="font-semibold text-[#38BDF8] hover:text-white transition-colors">
            Create an account
          </Link>
        </p>
        <p className="text-[11px] text-[#64748B]">
          By signing in, you agree to TripJugaadu{' '}
          <Link href="/terms" className="underline hover:text-[#CBD5E1]">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="underline hover:text-[#CBD5E1]">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
