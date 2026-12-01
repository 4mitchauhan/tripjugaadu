'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Send } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminSupportTicket } from '@/lib/admin/types';

const TICKET_STATUSES: AdminSupportTicket['status'][] = [
  'OPEN',
  'IN_PROGRESS',
  'WAITING_FOR_CUSTOMER',
  'RESOLVED',
  'CLOSED',
];

export default function AdminSupportPage() {
  const [rows, setRows] = useState<AdminSupportTicket[]>([]);
  const [selected, setSelected] = useState<AdminSupportTicket | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminSupportTicket[]>('support');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sendReply = async () => {
    if (!selected || !replyDraft.trim()) return;
    const nextMessages = [
      ...selected.messages,
      { sender: 'Support Admin', body: replyDraft.trim(), at: new Date().toISOString() },
    ];
    const res = await patchEntityApi<AdminSupportTicket>('support', {
      id: selected.id,
      messages: nextMessages,
      internalNotes: notesDraft,
      status: selected.status === 'OPEN' ? 'IN_PROGRESS' : selected.status,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Reply blocked.' });
      return;
    }
    setReplyDraft('');
    setToast({ type: 'success', text: `Reply appended to ${selected.ticketRef}.` });
    if (res.data) setSelected(res.data);
    load();
  };

  const updateStatus = async (status: AdminSupportTicket['status']) => {
    if (!selected) return;
    const res = await patchEntityApi<AdminSupportTicket>('support', {
      id: selected.id,
      status,
      internalNotes: notesDraft,
    });
    if (res.ok && res.data) {
      setSelected(res.data);
      setToast({ type: 'success', text: `Ticket ${selected.ticketRef} marked ${status}.` });
      load();
    }
  };

  const columns: AdminColumn<AdminSupportTicket>[] = [
    {
      key: 'ref',
      label: 'Ticket',
      sortValue: (t) => t.ticketRef,
      render: (t) => (
        <div>
          <span className="font-mono font-bold text-[#38BDF8] block">{t.ticketRef}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {t.category} • {t.priority}
          </span>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (t) => (
        <div>
          <span className="font-semibold text-white block">{t.customerName}</span>
          <span className="text-[11px] text-[#94A3B8]">{t.customerEmail}</span>
        </div>
      ),
    },
    {
      key: 'latest',
      label: 'Latest Message',
      render: (t) => (
        <p className="text-xs text-[#CBD5E1] line-clamp-2 max-w-md">
          {t.messages[t.messages.length - 1]?.body || '—'}
        </p>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <AdminStatusBadge status={t.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <button
          type="button"
          onClick={() => {
            setSelected(t);
            setNotesDraft(t.internalNotes || '');
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
        >
          <Eye size={12} />
          Respond
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Support Tickets Desk"
      subtitle="Investigate booking disputes, payment issues, emergency trip support, and SLA statuses."
      resource="support"
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search tickets by ID, customer, booking ref, or message..."
        statusOptions={TICKET_STATUSES}
        getStatus={(t) => t.status}
        exportFilename="tripjugaadu-support-tickets.csv"
      />

      <AdminSlideOver
        open={Boolean(selected)}
        title={selected ? `${selected.ticketRef} • ${selected.customerName}` : 'Support Ticket'}
        subtitle={selected ? `${selected.category} (${selected.priority})` : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-white/10 bg-white/[0.03]">
              <AdminStatusBadge status={selected.status} />
              <div className="flex flex-wrap gap-1.5">
                {TICKET_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateStatus(st)}
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold ${
                      selected.status === st
                        ? 'bg-[#00AEEF] text-[#010611] border-[#00AEEF]'
                        : 'bg-white/5 text-[#CBD5E1] border-white/15'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {selected.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border ${
                    m.sender.includes('Admin')
                      ? 'bg-[#00AEEF]/10 border-[#00AEEF]/30 ml-6'
                      : 'bg-white/[0.04] border-white/10 mr-6'
                  }`}
                >
                  <div className="flex justify-between text-[10px] text-[#94A3B8] mb-1">
                    <span className="font-bold text-white">{m.sender}</span>
                    <span>{m.at.slice(0, 16).replace('T', ' ')}</span>
                  </div>
                  <p className="text-xs text-[#E2E8F0]">{m.body}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-[#94A3B8]">Internal Investigation Notes</label>
              <textarea
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>

            <div className="flex gap-2">
              <input
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Write a reply to the traveller..."
                className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <button
                type="button"
                onClick={sendReply}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] text-[#010611] font-bold"
              >
                <Send size={13} /> Send
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
