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

  const [prefs, setPrefs] = useState({
    bookingAlerts: true,
    cancellationAlerts: true,
    refundAlerts: true,
    tripReminders: true,
    checkInReminders: true,
    activityUpdates: true,
    offersCoupons: false,
    securityAlerts: true,
    loginAlerts: true,
  });
  const [prefStatus, setPrefStatus] = useState('');
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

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
    setPrefs({
      bookingAlerts: user.preferences.bookingAlerts ?? user.preferences.notificationsEnabled,
      cancellationAlerts: user.preferences.cancellationAlerts ?? user.preferences.notificationsEnabled,
      refundAlerts: user.preferences.refundAlerts ?? user.preferences.notificationsEnabled,
      tripReminders: user.preferences.tripReminders,
      checkInReminders: user.preferences.checkInReminders ?? user.preferences.tripReminders,
      activityUpdates: user.preferences.activityUpdates ?? user.preferences.tripReminders,
      offersCoupons: user.preferences.offersCoupons ?? user.preferences.marketingEmails,
      securityAlerts: user.preferences.securityAlerts ?? true,
      loginAlerts: user.preferences.loginAlerts ?? true,
    });
  }, [user]);

  type GranularPrefKey = keyof typeof prefs;

  const handleTogglePreference = async (field: GranularPrefKey, nextVal: boolean) => {
    const nextPrefs = { ...prefs, [field]: nextVal };
    setPrefs(nextPrefs);

    await updateProfile({
      preferences: {
        ...nextPrefs,
        notificationsEnabled:
          nextPrefs.bookingAlerts || nextPrefs.cancellationAlerts || nextPrefs.refundAlerts,
        marketingEmails: nextPrefs.offersCoupons,
      },
    });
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
        <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
            >
              <Bell size={16} className="text-[#00AEEF]" />
              <span>Notification Preferences</span>
            </h2>
            {prefStatus && <span className="text-xs text-[#14B8A6]">{prefStatus}</span>}
          </div>

          {[
            {
              group: 'Booking',
              items: [
                { key: 'bookingAlerts' as const, label: 'Booking confirmations', desc: 'Vouchers and operator slot confirmations.' },
                { key: 'cancellationAlerts' as const, label: 'Cancellations', desc: 'Schedule changes and cancellation notices.' },
                { key: 'refundAlerts' as const, label: 'Refunds', desc: 'Wallet credit and bank refund updates.' },
              ],
            },
            {
              group: 'Trip',
              items: [
                { key: 'tripReminders' as const, label: 'Upcoming trip reminders', desc: 'Departure countdowns and packing checklists.' },
                { key: 'checkInReminders' as const, label: 'Check-in reminders', desc: 'Hotel check-in and shuttle pickup details.' },
                { key: 'activityUpdates' as const, label: 'Activity updates', desc: 'River, weather, and guide meeting updates.' },
              ],
            },
            {
              group: 'Offers',
              items: [
                { key: 'offersCoupons' as const, label: 'Deals, coupons & personalized offers', desc: 'Curated seasonal passes matching your preferences.' },
              ],
            },
            {
              group: 'Account',
              items: [
                { key: 'securityAlerts' as const, label: 'Security alerts', desc: 'Password changes and email verification notices.' },
                { key: 'loginAlerts' as const, label: 'Login alerts', desc: 'New session sign-in notifications.' },
              ],
            },
          ].map((section) => (
            <div key={section.group} className="space-y-2 pt-2 first:pt-0 border-t border-white/8 first:border-t-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8] block">
                {section.group}
              </span>
              {section.items.map((row) => (
                <label
                  key={row.key}
                  className="flex items-start justify-between gap-4 py-1.5 cursor-pointer"
                >
                  <div>
                    <span className="text-sm font-medium text-white block">{row.label}</span>
                    <span className="text-xs text-[#94A3B8]">{row.desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs[row.key]}
                    onChange={(e) => handleTogglePreference(row.key, e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#00AEEF]"
                  />
                </label>
              ))}
            </div>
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
          {!confirmLogoutAll ? (
            <button
              type="button"
              onClick={() => setConfirmLogoutAll(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/20 hover:border-white/40 text-xs font-semibold text-white"
            >
              <LogOut size={14} />
              <span>Logout All Devices</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleLogoutAll}
                className="px-3.5 py-2 rounded-xl bg-red-500 text-white font-bold"
              >
                Confirm Sign Out Everywhere
              </button>
              <button
                type="button"
                onClick={() => setConfirmLogoutAll(false)}
                className="px-3 py-2 rounded-xl bg-white/10 text-white"
              >
                Cancel
              </button>
            </div>
          )}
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
