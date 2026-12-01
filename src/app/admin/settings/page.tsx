'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Save, Settings } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminToastBanner } from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminSystemSettings } from '@/lib/admin/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSystemSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminSystemSettings>('settings');
    if (res.ok && res.data) setSettings(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const res = await patchEntityApi<AdminSystemSettings>(
      'settings',
      settings as unknown as Record<string, unknown>
    );
    setSaving(false);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Only Super Admin can change system settings.' });
      return;
    }
    setToast({ type: 'success', text: 'Global platform settings saved and audited.' });
    load();
  };

  if (!settings) {
    return (
      <AdminShell title="System Settings" resource="settings">
        <div className="h-56 rounded-2xl bg-white/[0.03] border border-white/10 animate-pulse" />
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title="System Settings"
      subtitle="Platform identity, booking SLA rules, fee defaults, notifications, SEO, and maintenance mode."
      resource="settings"
      actions={
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Save size={14} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      }
    >
      <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-bold text-white normal-case tracking-normal flex items-center gap-2"
          >
            <Settings size={15} className="text-[#38BDF8]" /> General & Contact
          </h2>
          <input
            value={settings.general.siteName}
            onChange={(e) =>
              setSettings({ ...settings, general: { ...settings.general, siteName: e.target.value } })
            }
            placeholder="Platform Name"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              value={settings.general.supportEmail}
              onChange={(e) =>
                setSettings({ ...settings, general: { ...settings.general, supportEmail: e.target.value } })
              }
              placeholder="Support Email"
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
            <input
              value={settings.general.supportPhone}
              onChange={(e) =>
                setSettings({ ...settings, general: { ...settings.general, supportPhone: e.target.value } })
              }
              placeholder="Support Phone"
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
          </div>
          <input
            value={settings.general.address}
            onChange={(e) =>
              setSettings({ ...settings, general: { ...settings.general, address: e.target.value } })
            }
            placeholder="Headquarters"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-bold text-white normal-case tracking-normal"
          >
            Booking SLA & Payments Defaults
          </h2>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Enquiry Timeout (hrs)</label>
              <input
                type="number"
                value={settings.booking.enquiryTimeoutHours}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    booking: { ...settings.booking, enquiryTimeoutHours: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Auto-Cancel (mins)</label>
              <input
                type="number"
                value={settings.booking.autoCancelUnpaidMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    booking: { ...settings.booking, autoCancelUnpaidMinutes: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Free Cancel (hrs)</label>
              <input
                type="number"
                value={settings.booking.freeCancellationWindowHours}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    booking: { ...settings.booking, freeCancellationWindowHours: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Default Commission %</label>
              <input
                type="number"
                value={settings.payments.platformCommissionPct}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payments: { ...settings.payments, platformCommissionPct: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Convenience Fee %</label>
              <input
                type="number"
                value={settings.payments.convenienceFeePct}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payments: { ...settings.payments, convenienceFeePct: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">GST %</label>
              <input
                type="number"
                value={settings.payments.gstPct}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payments: { ...settings.payments, gstPct: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-bold text-white normal-case tracking-normal"
          >
            Notification Channels & Global SEO
          </h2>
          <div className="flex flex-wrap gap-4 text-xs text-white">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.emailEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifications: { ...settings.notifications, emailEnabled: e.target.checked },
                  })
                }
                className="accent-[#00AEEF]"
              />
              Email Dispatch
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.smsEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifications: { ...settings.notifications, smsEnabled: e.target.checked },
                  })
                }
                className="accent-[#00AEEF]"
              />
              SMS OTP & Alerts
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.whatsappEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifications: { ...settings.notifications, whatsappEnabled: e.target.checked },
                  })
                }
                className="accent-[#00AEEF]"
              />
              WhatsApp Updates
            </label>
          </div>
          <input
            value={settings.seo.globalTitle}
            onChange={(e) =>
              setSettings({ ...settings, seo: { ...settings.seo, globalTitle: e.target.value } })
            }
            placeholder="Global SEO Title"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <textarea
            rows={2}
            value={settings.seo.globalDescription}
            onChange={(e) =>
              setSettings({ ...settings, seo: { ...settings.seo, globalDescription: e.target.value } })
            }
            placeholder="Global SEO Description"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
        </div>

        <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5 space-y-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-bold text-amber-200 normal-case tracking-normal flex items-center gap-2"
          >
            <AlertTriangle size={16} /> Maintenance Mode Guard
          </h2>
          <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={settings.maintenance.maintenanceMode}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maintenance: { ...settings.maintenance, maintenanceMode: e.target.checked },
                })
              }
              className="accent-amber-400"
            />
            Enable Public Maintenance Notice Banner
          </label>
          <textarea
            rows={2}
            value={settings.maintenance.maintenanceMessage}
            onChange={(e) =>
              setSettings({
                ...settings,
                maintenance: { ...settings.maintenance, maintenanceMessage: e.target.value },
              })
            }
            className="w-full px-3 py-2 rounded-xl bg-[#041024] border border-amber-400/30 text-xs text-white"
          />
        </div>
      </form>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
