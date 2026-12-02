'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  ActivityPreferenceOption,
  TravelStyleOption,
} from '@/lib/auth/types';
import {
  getPasswordChecks,
  isStrongPassword,
  validateEmail,
  validatePhone,
} from '@/lib/auth/validation';
import { OTPVerification } from './OTPVerification';
import { PreferenceSelector } from './PreferenceSelector';

type SignupStep = 1 | 2 | 3 | 4;

export function SignupForm() {
  const router = useRouter();
  const { register, sendOtp, verifyOtp, updateProfile } = useAuth();

  const [step, setStep] = useState<SignupStep>(1);

  // Step 1 fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2 OTP state
  const [devOtpPreview, setDevOtpPreview] = useState<string | undefined>();
  const [emailNotice, setEmailNotice] = useState('');

  // Step 3 & 4 optional profile/preferences
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [country, setCountry] = useState('India');
  const [selectedActivities, setSelectedActivities] = useState<ActivityPreferenceOption[]>([
    'Adventure',
    'Mountains',
  ]);
  const [selectedStyles, setSelectedStyles] = useState<TravelStyleOption[]>(['Adventure']);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();

  const pwChecks = getPasswordChecks(password);

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldError(undefined);

    if (fullName.trim().length < 2) {
      setFieldError('fullName');
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!validateEmail(email)) {
      setFieldError('email');
      setErrorMsg('Enter a valid email address.');
      return;
    }
    if (!validatePhone(phone)) {
      setFieldError('phone');
      setErrorMsg('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!isStrongPassword(password)) {
      setFieldError('password');
      setErrorMsg('Choose a strong password meeting all 4 requirements below.');
      return;
    }
    if (password !== confirmPassword) {
      setFieldError('confirmPassword');
      setErrorMsg('Password and confirmation do not match.');
      return;
    }

    setIsSubmitting(true);
    const res = await register({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setFieldError(res.field);
      setErrorMsg(res.message || 'Unable to create account.');
      return;
    }

    setDevOtpPreview(res.devOtpPreview);
    setEmailNotice(res.emailNotice || '');
    setStep(2);
  };

  const handleStep2Verify = async (code: string) => {
    setErrorMsg('');
    setIsSubmitting(true);
    const res = await verifyOtp({
      identifier: email.trim(),
      code,
      purpose: 'signup',
      rememberMe: true,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Verification failed.');
      return;
    }

    setStep(3);
  };

  const handleCompleteOnboarding = async (skipAll = false) => {
    setIsSubmitting(true);
    await updateProfile({
      onboardingCompleted: true,
      ...(skipAll
        ? {}
        : {
            profile: { city, state: stateName, country },
            preferences: {
              preferredActivities: selectedActivities,
              travelStyles: selectedStyles,
            },
          }),
    });
    setIsSubmitting(false);
    router.push('/dashboard');
  };

  const stepLabels = ['Account', 'Verify', 'Profile', 'Style'];

  return (
    <div className="space-y-6">
      {/* Compact Step Indicator */}
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
        {stepLabels.map((label, idx) => {
          const num = (idx + 1) as SignupStep;
          const active = step === num;
          const done = step > num;
          return (
            <div key={label} className="flex items-center gap-2 min-w-0">
              <span
                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 border ${
                  done
                    ? 'bg-[#14B8A6]/20 border-[#14B8A6] text-[#14B8A6]'
                    : active
                    ? 'bg-[#00AEEF] border-[#00AEEF] text-[#010611]'
                    : 'bg-[#010611] border-white/15 text-[#94A3B8]'
                }`}
              >
                {done ? <Check size={12} /> : num}
              </span>
              <span
                className={`text-xs font-medium hidden sm:inline truncate ${
                  active ? 'text-white' : 'text-[#94A3B8]'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <form onSubmit={handleStep1Submit} className="space-y-4">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-xl sm:text-2xl font-bold text-white"
            >
              Create your TripJugaadu account
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
              Save trips, manage bookings, and discover your next adventure.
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
              htmlFor="signup-name"
              className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Priya Sharma"
              className={`w-full px-4 py-2.5 rounded-xl bg-[#010611] border text-sm text-white outline-none transition-all ${
                fieldError === 'fullName'
                  ? 'border-red-500'
                  : 'border-white/15 focus:border-[#00AEEF]'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@example.com"
                className={`w-full px-4 py-2.5 rounded-xl bg-[#010611] border text-sm text-white outline-none transition-all ${
                  fieldError === 'email'
                    ? 'border-red-500'
                    : 'border-white/15 focus:border-[#00AEEF]'
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="signup-phone"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
              >
                Mobile Number
              </label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className={`w-full px-4 py-2.5 rounded-xl bg-[#010611] border text-sm text-white outline-none transition-all ${
                  fieldError === 'phone'
                    ? 'border-red-500'
                    : 'border-white/15 focus:border-[#00AEEF]'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="signup-password"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create password"
                  className={`w-full px-4 py-2.5 pr-10 rounded-xl bg-[#010611] border text-sm text-white outline-none transition-all ${
                    fieldError === 'password'
                      ? 'border-red-500'
                      : 'border-white/15 focus:border-[#00AEEF]'
                  }`}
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
                htmlFor="signup-confirm-password"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5"
              >
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className={`w-full px-4 py-2.5 rounded-xl bg-[#010611] border text-sm text-white outline-none transition-all ${
                  fieldError === 'confirmPassword'
                    ? 'border-red-500'
                    : 'border-white/15 focus:border-[#00AEEF]'
                }`}
              />
            </div>
          </div>

          {/* Password Requirements Checklist */}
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
            className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Creating Account...' : 'Continue to Verification'}</span>
            {!isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
          </button>

          <p className="text-center text-xs text-[#94A3B8]">
            Already have a TripJugaadu account?{' '}
            <Link href="/login" className="font-semibold text-[#38BDF8] hover:text-white">
              Sign in
            </Link>
          </p>
        </form>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-xl sm:text-2xl font-bold text-white"
            >
              Verify your email address
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
              Check your inbox for the 6-digit verification code to confirm your account.
            </p>
          </div>

          {emailNotice && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
              <span>{emailNotice}</span>
            </div>
          )}

          <OTPVerification
            identifier={email}
            purposeLabel="We sent a 6-digit email verification code to"
            initialDevOtp={devOtpPreview}
            isSubmitting={isSubmitting}
            error={errorMsg}
            onVerify={handleStep2Verify}
            onResend={async () => sendOtp({ identifier: email.trim(), purpose: 'signup' })}
            onSkip={() => setStep(3)}
            skipLabel="Verify later & continue setup →"
          />
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-xl sm:text-2xl font-bold text-white"
            >
              Build your traveller profile
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
              Optional details help us tailor trail routes near you.
            </p>
          </div>

          <PreferenceSelector
            mode="profile-step"
            city={city}
            stateName={stateName}
            country={country}
            onLocationChange={(field, val) => {
              if (field === 'city') setCity(val);
              if (field === 'state') setStateName(val);
              if (field === 'country') setCountry(val);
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

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleCompleteOnboarding(true)}
              className="text-xs font-medium text-[#94A3B8] hover:text-white"
            >
              Skip for now
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] font-bold text-sm inline-flex items-center gap-2 transition-all"
            >
              <span>Next: Travel Style</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-xl sm:text-2xl font-bold text-white"
            >
              Tell us how you like to travel.
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
              You can update your travel preferences anytime from Profile.
            </p>
          </div>

          <PreferenceSelector
            mode="style-step"
            selectedActivities={selectedActivities}
            onToggleActivity={() => {}}
            selectedStyles={selectedStyles}
            onToggleStyle={(style) =>
              setSelectedStyles((prev) =>
                prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
              )
            }
          />

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleCompleteOnboarding(true)}
              disabled={isSubmitting}
              className="text-xs font-medium text-[#94A3B8] hover:text-white"
            >
              Skip &amp; open dashboard
            </button>
            <button
              type="button"
              onClick={() => handleCompleteOnboarding(false)}
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm inline-flex items-center gap-2 transition-all"
            >
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              <span>{isSubmitting ? 'Saving...' : 'Complete Setup'}</span>
              {!isSubmitting && <ArrowRight size={15} aria-hidden="true" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
