'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  LogOut,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { CURRENCIES, CurrencyCode, Locale, LOCALES } from '@/lib/i18n';
import { isStrongPassword } from '@/lib/auth/validation';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export default function SettingsPage() {
  const router = useRouter();
  const {
    user,
    updateProfile,
    changePassword,
    logoutAllDevices,
    deleteAccount,
  } = useAuth();
  const { currency, setCurrency, locale, setLocale } = useLocale();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [tripReminders, setTripReminders] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [prefStatus, setPrefStatus] = useState('');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Account deletion modal
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setNotificationsEnabled(user.preferences.notificationsEnabled);
    setTripReminders(user.preferences.tripReminders);
    setMarketingEmails(user.preferences.marketingEmails);
  }, [user]);

  const handleTogglePreference = async (
    field: 'notificationsEnabled' | 'tripReminders' | 'marketingEmails',
    nextVal: boolean
  ) => {
    if (field === 'notificationsEnabled') setNotificationsEnabled(nextVal);
    if (field === 'tripReminders') setTripReminders(nextVal);
    if (field === 'marketingEmails') setMarketingEmails(nextVal);

    await updateProfile({ preferences: { [field]: nextVal } });
    setPrefStatus('Preferences saved.');
    setTimeout(() => setPrefStatus(''), 2500);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);

    if (!currentPassword || !newPassword) {
      setPwMessage({ ok: false, text: 'Enter your current and new password.' });
      return;
    }
    if (!isStrongPassword(newPassword)) {
      setPwMessage({
        ok: false,
        text: 'New password must be 8+ characters with uppercase, lowercase, and a number.',
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwMessage({ ok: false, text: 'New password confirmation does not match.' });
      return;
    }

    setPwSaving(true);
    const res = await changePassword(currentPassword, newPassword);
    setPwSaving(false);

    if (!res.ok) {
      setPwMessage({ ok: false, text: res.message || 'Unable to change password.' });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPwMessage({ ok: true, text: 'Password updated cleanly.' });
  };

  const handleLogoutAll = async () => {
    await logoutAllDevices();
    router.push('/login');
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');
    if (!deletePassword) {
      setDeleteError('Enter your password to confirm permanent deletion.');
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
    <DashboardShell
      title="Account & Security Settings"
      subtitle="Control alerts, regional formatting, password security, and active device sessions."
    >
      {/* Notification & Regional Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
            >
              <Bell size={16} className="text-[#00AEEF]" />
              <span>Notifications</span>
            </h2>
            {prefStatus && <span className="text-xs text-[#14B8A6]">{prefStatus}</span>}
          </div>

          {[
            {
              key: 'notificationsEnabled' as const,
              label: 'Booking & Voucher Alerts',
              desc: 'Instant updates for booking confirmations and cancellations.',
              val: notificationsEnabled,
            },
            {
              key: 'tripReminders' as const,
              label: 'Pre-Departure Checklists',
              desc: 'Reporting time, weather alerts, and gear reminders.',
              val: tripReminders,
            },
            {
              key: 'marketingEmails' as const,
              label: 'Curated Seasonal Routes',
              desc: 'Occasional mountain passes & heritage retreat drops.',
              val: marketingEmails,
            },
          ].map((row) => (
            <label
              key={row.key}
              className="flex items-start justify-between gap-4 py-2 cursor-pointer"
            >
              <div>
                <span className="text-sm font-medium text-white block">{row.label}</span>
                <span className="text-xs text-[#94A3B8]">{row.desc}</span>
              </div>
              <input
                type="checkbox"
                checked={row.val}
                onChange={(e) => handleTogglePreference(row.key, e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#00AEEF]"
              />
            </label>
          ))}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2 pb-3 border-b border-white/10"
          >
            <Globe size={16} className="text-[#00AEEF]" />
            <span>Currency &amp; Language</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[#94A3B8] mb-1.5">Display Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-sm text-white outline-none"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].symbol} {code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1.5">Interface Language</label>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-sm text-white outline-none"
              >
                {(Object.keys(LOCALES) as Locale[]).map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALES[loc].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Password Security */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-4">
        <h2
          style={{ fontFamily: 'var(--font-body)' }}
          className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2 pb-3 border-b border-white/10"
        >
          <Lock size={16} className="text-[#00AEEF]" />
          <span>Change Password</span>
        </h2>

        {pwMessage && (
          <div
            role={pwMessage.ok ? 'status' : 'alert'}
            className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
              pwMessage.ok
                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                : 'bg-red-500/10 border-red-500/35 text-red-200'
            }`}
          >
            {pwMessage.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>{pwMessage.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-sm text-white outline-none"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={pwSaving}
              className="px-5 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] disabled:opacity-50 text-[#010611] font-bold text-xs inline-flex items-center gap-2"
            >
              {pwSaving && <Loader2 size={14} className="animate-spin" />}
              <span>{pwSaving ? 'Updating...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Danger Zone */}
      <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6 space-y-4">
        <div className="flex items-center gap-2 text-red-300">
          <AlertTriangle size={17} />
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold normal-case tracking-normal"
          >
            Session Control &amp; Danger Zone
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-red-500/20">
          <div>
            <p className="text-sm font-semibold text-white">Sign out from all devices</p>
            <p className="text-xs text-[#94A3B8]">
              Invalidates all active HTTP-only session cookies everywhere.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogoutAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/20 hover:border-white/40 text-xs font-semibold text-white"
          >
            <LogOut size={14} />
            <span>Logout All Devices</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-red-500/20">
          <div>
            <p className="text-sm font-semibold text-red-200">Delete Account</p>
            <p className="text-xs text-[#94A3B8]">
              Permanently remove your profile and travel workspace. Requires password confirmation.
            </p>
          </div>

          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-500/40 bg-red-500/15 hover:bg-red-500/25 text-xs font-semibold text-red-200"
            >
              <Trash2 size={14} />
              <span>Delete Account</span>
            </button>
          ) : (
            <form onSubmit={handleDeleteAccount} className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Confirm password"
                className="px-3 py-2 rounded-xl bg-[#010611] border border-red-500/40 text-xs text-white outline-none"
              />
              <button
                type="submit"
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteError('');
                }}
                className="px-3 py-2 rounded-xl bg-white/10 text-xs text-white"
              >
                Cancel
              </button>
              {deleteError && <span className="w-full text-xs text-red-300">{deleteError}</span>}
            </form>
          )}
        </div>
      </section>
    </DashboardShell>
  );
}
