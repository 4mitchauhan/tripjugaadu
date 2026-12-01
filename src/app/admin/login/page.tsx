'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ADMIN_PRESETS = [
  { role: 'SUPER_ADMIN', email: 'admin@tripjugaadu.com', pass: 'adminpass123', label: 'Super Admin' },
  { role: 'OPERATIONS_ADMIN', email: 'ops@tripjugaadu.com', pass: 'opspass123', label: 'Operations' },
  { role: 'FINANCE_ADMIN', email: 'finance@tripjugaadu.com', pass: 'finpass123', label: 'Finance' },
  { role: 'CONTENT_ADMIN', email: 'content@tripjugaadu.com', pass: 'contentpass123', label: 'Content/CMS' },
  { role: 'SUPPORT_ADMIN', email: 'support@tripjugaadu.com', pass: 'supportpass123', label: 'Support' },
];

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams?.get('redirect') || '/admin';
  const { login, logout } = useAuth();

  const [email, setEmail] = useState('admin@tripjugaadu.com');
  const [password, setPassword] = useState('adminpass123');
  const [showPw, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    const res = await login({ identifier: email.trim(), password, rememberMe: true });
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.message || 'Authentication failed.');
      return;
    }

    if (res.user?.role !== 'ADMIN') {
      await logout();
      setErrorMsg('This account does not have Administrator privileges.');
      return;
    }

    router.push(redirectTo);
  };

  return (
    <div className="min-h-screen bg-[#010611] pt-24 pb-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-3xl border border-white/12 bg-[#041024] p-7 sm:p-9 shadow-2xl space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00AEEF]/12 border border-[#00AEEF]/35 text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
            <ShieldCheck size={13} />
            <span>TripJugaadu Internal Operations</span>
          </span>
          <h1
            style={{ fontFamily: 'var(--font-body)' }}
            className="mt-3 text-2xl sm:text-3xl font-bold text-white normal-case tracking-tight"
          >
            Admin Panel Sign In
          </h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Role-based access control protected by HTTP-only signed session cookies.
          </p>
        </div>

        {/* Role Preset Switcher for Testing RBAC */}
        <div className="p-3.5 rounded-2xl bg-[#071B3A]/55 border border-white/10 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#94A3B8] block">
            Quick Fill RBAC Staff Role (Dev Testing)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ADMIN_PRESETS.map((preset) => (
              <button
                key={preset.role}
                type="button"
                onClick={() => {
                  setEmail(preset.email);
                  setPassword(preset.pass);
                  setErrorMsg('');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  email === preset.email
                    ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                    : 'bg-[#010611] border-white/12 text-[#CBD5E1] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 flex items-start gap-2.5 text-xs text-red-200"
          >
            <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-11 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <span>{loading ? 'Authenticating...' : 'Enter Admin Control Center'}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#94A3B8]">
          <Link href="/" className="hover:text-white">
            ← Back to Public Website
          </Link>
          <Link href="/login" className="text-[#38BDF8] hover:underline">
            Traveller Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#010611] pt-24 text-center text-sm text-[#94A3B8]">Loading admin sign in...</div>}>
      <AdminLoginContent />
    </Suspense>
  );
}
