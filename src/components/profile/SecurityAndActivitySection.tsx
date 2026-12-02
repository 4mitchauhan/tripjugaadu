'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Laptop,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAccountData } from '@/context/AccountDataContext';
import { isStrongPassword } from '@/lib/auth/validation';

export function SecurityAndActivitySection() {
  const router = useRouter();
  const { user, changePassword, logoutAllDevices, deleteAccount } = useAuth();
  const { sessions, activities, revokeSession, logActivity } = useAccountData();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (!currentPassword || !newPassword) {
      setPwMsg({ ok: false, text: 'Enter your current and new password.' });
      return;
    }
    if (!isStrongPassword(newPassword)) {
      setPwMsg({
        ok: false,
        text: 'New password must be 8+ characters with uppercase, lowercase, and a number.',
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwMsg({ ok: false, text: 'Password confirmation does not match.' });
      return;
    }

    setPwSaving(true);
    const res = await changePassword(currentPassword, newPassword);
    setPwSaving(false);

    if (!res.ok) {
      setPwMsg({ ok: false, text: res.message || 'Unable to update password.' });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    logActivity('Password updated', 'Changed account password', 'security');
    setPwMsg({ ok: true, text: 'Password updated cleanly.' });
  };

  const handleLogoutAll = async () => {
    await logoutAllDevices();
    router.push('/login');
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');
    if (!deletePassword) {
      setDeleteError('Enter your password to confirm deletion.');
      return;
    }
    setDeleting(true);
    const res = await deleteAccount(deletePassword);
    setDeleting(false);
    if (!res.ok) {
      setDeleteError(res.message || 'Could not delete account.');
      return;
    }
    router.push('/');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Password & 2FA */}
        <div className="xl:col-span-6 space-y-5">
          {/* Two-Factor Email OTP Status */}
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
                <ShieldCheck size={17} aria-hidden="true" />
              </div>
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-body)' }}
                  className="text-base font-semibold text-white normal-case tracking-normal"
                >
                  Two-Factor Email OTP
                </h2>
                <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">
                  {user?.isEmailVerified
                    ? `Active via Resend OTP on ${user.email} for sign-ins and password resets.`
                    : 'Verify your email address to enable one-time verification codes.'}
                </p>
              </div>
            </div>
            {!user?.isEmailVerified ? (
              <Link
                href={`/verify?channel=email&identifier=${encodeURIComponent(user?.email || '')}`}
                className="px-3 py-1.5 rounded-lg bg-[#00AEEF] text-[#010611] text-xs font-bold shrink-0"
              >
                Enable
              </Link>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300 shrink-0">
                Active
              </span>
            )}
          </section>

          {/* Change Password */}
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-white/10">
              <Lock size={16} className="text-[#00AEEF]" aria-hidden="true" />
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Change Password
              </h2>
            </div>

            {pwMsg && (
              <div
                role={pwMsg.ok ? 'status' : 'alert'}
                className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  pwMsg.ok
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                    : 'bg-red-500/10 border-red-500/35 text-red-200'
                }`}
              >
                {pwMsg.ok ? (
                  <CheckCircle2 size={15} className="shrink-0" />
                ) : (
                  <AlertCircle size={15} className="shrink-0" />
                )}
                <span>{pwMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#94A3B8] mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#94A3B8] mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={pwSaving}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
              >
                {pwSaving && <Loader2 size={13} className="animate-spin" />}
                <span>Update Password</span>
              </button>
            </form>
          </section>
        </div>

        {/* Right: Active Sessions & Trusted Devices */}
        <div className="xl:col-span-6 space-y-5">
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Laptop size={16} className="text-[#00AEEF]" aria-hidden="true" />
                <div>
                  <h2
                    style={{ fontFamily: 'var(--font-body)' }}
                    className="text-base font-semibold text-white normal-case tracking-normal"
                  >
                    Active Sessions &amp; Login Activity
                  </h2>
                </div>
              </div>

              {!confirmLogoutAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmLogoutAll(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] hover:text-white"
                >
                  <LogOut size={13} aria-hidden="true" />
                  <span>Log out all devices</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleLogoutAll}
                    className="px-2.5 py-1 rounded-lg bg-red-500 text-white font-semibold"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmLogoutAll(false)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="rounded-xl border border-white/10 bg-[#010611]/55 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        {sess.browser} · {sess.os} · {sess.location}
                      </span>
                      {sess.current && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-[10px] font-semibold text-emerald-300">
                          This device
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{sess.lastActive}</p>
                  </div>

                  {!sess.current && (
                    <button
                      type="button"
                      onClick={() => revokeSession(sess.id)}
                      className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-red-400/40 text-xs font-medium text-[#CBD5E1] hover:text-red-300 transition-colors shrink-0"
                    >
                      Sign out
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Account Activity Timeline */}
          <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-white/10">
              <Activity size={16} className="text-[#00AEEF]" aria-hidden="true" />
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Account Activity
              </h2>
            </div>

            {activities.length > 0 ? (
              <ol className="relative border-l border-white/12 ml-2 space-y-4">
                {activities.slice(0, 6).map((act) => (
                  <li key={act.id} className="pl-5 relative">
                    <span className="absolute -left-[4px] top-1.5 w-2 h-2 rounded-full bg-[#38BDF8]" />
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {act.action}
                      </span>
                      <span className="text-[11px] text-[#64748B] shrink-0">
                        {new Date(act.timestamp).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{act.detail}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-[#94A3B8]">
                Activity updates appear here as you create trips, save stays, or update settings.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Separated Destructive Action: Delete Account */}
      <section className="rounded-2xl border border-red-500/25 bg-red-500/[0.04] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-sm font-semibold text-white normal-case tracking-normal"
              >
                Delete Account
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Permanently removes your TripJugaadu profile, saved itineraries, and active sessions.
              </p>
            </div>
          </div>

          {!showDeleteConfirm && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-400/35 text-xs font-semibold text-red-300 hover:bg-red-500/15 transition-colors shrink-0"
            >
              <Trash2 size={13} aria-hidden="true" />
              <span>Delete Account</span>
            </button>
          )}
        </div>

        {showDeleteConfirm && (
          <form
            onSubmit={handleDeleteAccount}
            className="mt-4 pt-4 border-t border-red-500/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Confirm current password"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#010611] border border-red-400/35 text-sm text-white outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold"
              >
                {deleting ? 'Deleting...' : 'Confirm Deletion'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteError('');
                }}
                className="px-4 py-2.5 rounded-xl border border-white/15 text-xs text-white"
              >
                Cancel
              </button>
            </div>
            {deleteError && <p className="text-xs text-red-300">{deleteError}</p>}
          </form>
        )}
      </section>
    </div>
  );
}
