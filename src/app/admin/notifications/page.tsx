'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminStatusBadge, AdminToastBanner } from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminNotificationTemplate } from '@/lib/admin/types';

export default function AdminNotificationsPage() {
  const [templates, setTemplates] = useState<AdminNotificationTemplate[]>([]);
  const [editing, setEditing] = useState<AdminNotificationTemplate | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminNotificationTemplate[]>('notifications');
    if (res.ok && res.data) {
      setTemplates(res.data);
      if (!editing && res.data.length > 0) setEditing(res.data[0]);
    }
  }, [editing]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await patchEntityApi<AdminNotificationTemplate>('notifications', {
      id: editing.id,
      subject: editing.subject,
      body: editing.body,
      channel: editing.channel,
      active: editing.active,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Save failed.' });
      return;
    }
    setToast({ type: 'success', text: `Template '${editing.label}' updated.` });
    load();
  };

  return (
    <AdminShell
      title="Notifications & Messaging Templates"
      subtitle="Customize automated traveller/provider templates with dynamic merge tokens."
      resource="notifications"
    >
      <div className="mb-4 p-3 rounded-2xl border border-white/10 bg-white/[0.02] flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8]">
        <span>Supported merge tokens:</span>
        {['{{customer_name}}', '{{booking_id}}', '{{destination}}', '{{booking_date}}', '{{amount}}'].map(
          (tok) => (
            <code
              key={tok}
              className="px-2 py-0.5 rounded bg-[#00AEEF]/15 text-[#38BDF8] border border-[#00AEEF]/25"
            >
              {tok}
            </code>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          {templates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setEditing(tpl)}
              className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                editing?.id === tpl.id
                  ? 'border-[#00AEEF]/50 bg-[#00AEEF]/10'
                  : 'border-white/10 bg-white/[0.03] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Bell size={13} className="text-[#38BDF8]" />
                  {tpl.label}
                </span>
                <AdminStatusBadge status={tpl.active ? 'ACTIVE' : 'INACTIVE'} />
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                Event: <code>{tpl.eventKey}</code> • {tpl.channel}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7">
          {editing && (
            <form
              onSubmit={handleSave}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2
                    style={{ fontFamily: 'var(--font-body)' }}
                    className="text-base font-bold text-white normal-case tracking-normal"
                  >
                    {editing.label}
                  </h2>
                  <p className="text-[11px] text-[#94A3B8]">Event Key: {editing.eventKey}</p>
                </div>
                <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                    className="accent-[#00AEEF]"
                  />
                  Template Active
                </label>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Delivery Channel</label>
                <select
                  value={editing.channel}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      channel: e.target.value as AdminNotificationTemplate['channel'],
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#041024] border border-white/15 text-xs text-white"
                >
                  {(['EMAIL', 'SMS', 'WHATSAPP', 'ALL'] as const).map((ch) => (
                    <option key={ch} value={ch} className="bg-[#041024]">
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Subject / Header</label>
                <input
                  value={editing.subject}
                  onChange={(e) => setEditing({ ...editing, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Message Body</label>
                <textarea
                  rows={6}
                  value={editing.body}
                  onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white font-mono"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00AEEF] text-[#010611] text-xs font-bold"
              >
                <Save size={14} /> Save Template
              </button>
            </form>
          )}
        </div>
      </div>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
