'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Banknote, CheckCircle2, Plus } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { createEntityApi, listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminPayout } from '@/lib/admin/types';

export default function AdminPayoutsPage() {
  const [rows, setRows] = useState<AdminPayout[]>([]);
  const [selected, setSelected] = useState<AdminPayout | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [utrDraft, setUtrDraft] = useState('');
  const [newForm, setNewForm] = useState({
    providerName: '',
    providerId: 'prov-custom',
    grossAmount: 45000,
    commissionFee: 5400,
    refundDeduction: 0,
    periodLabel: 'Dec 2026 Cycle',
  });
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminPayout[]>('payouts');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markStatus = async (payout: AdminPayout, status: AdminPayout['status'], ref?: string) => {
    const res = await patchEntityApi<AdminPayout>('payouts', {
      id: payout.id,
      status,
      transactionRef: ref ?? payout.transactionRef,
      settledAt: status === 'PAID' ? new Date().toISOString() : undefined,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Finance Admin permission required.' });
      return;
    }
    setToast({ type: 'success', text: `Payout for ${payout.providerName} marked ${status}.` });
    setSelected(null);
    load();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEntityApi<AdminPayout>('payouts', {
      ...newForm,
      transactionRef: '',
      status: 'PENDING',
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Create failed.' });
      return;
    }
    setToast({ type: 'success', text: 'Settlement batch created.' });
    setCreateOpen(false);
    load();
  };

  const columns: AdminColumn<AdminPayout>[] = [
    {
      key: 'provider',
      label: 'Provider & Cycle',
      sortValue: (p) => p.providerName,
      render: (p) => (
        <div>
          <span className="font-semibold text-white block">{p.providerName}</span>
          <span className="text-[11px] text-[#94A3B8]">{p.periodLabel}</span>
        </div>
      ),
    },
    {
      key: 'formula',
      label: 'Gross - Comm - Refund',
      render: (p) => (
        <span className="text-xs text-[#CBD5E1] tabular-nums">
          ₹{p.grossAmount.toLocaleString('en-IN')} − ₹{p.commissionFee.toLocaleString('en-IN')} − ₹
          {p.refundDeduction.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'net',
      label: 'Net Payable',
      sortValue: (p) => p.netPayable,
      render: (p) => (
        <span className="font-bold text-[#38BDF8] tabular-nums">
          ₹{p.netPayable.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'utr',
      label: 'Settlement Ref',
      render: (p) => (
        <span className="font-mono text-xs text-[#CBD5E1]">{p.transactionRef || 'Pending UTR'}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <AdminStatusBadge status={p.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (p) => (
        <button
          type="button"
          onClick={() => {
            setSelected(p);
            setUtrDraft(p.transactionRef || `UTR-${Date.now().toString().slice(-6)}`);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
        >
          <Banknote size={12} />
          Settle
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Provider Payouts & Settlements"
      subtitle="Calculate Net Payable (Gross - Platform Commission - Refunds) and mark UTR settlements."
      resource="payouts"
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} />
          New Settlement Batch
        </button>
      }
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search payouts by provider name, period, or UTR reference..."
        statusOptions={['PENDING', 'PROCESSING', 'PAID', 'FAILED']}
        getStatus={(p) => p.status}
        exportFilename="tripjugaadu-payouts.csv"
      />

      <AdminSlideOver
        open={Boolean(selected)}
        title={selected ? `Settle ${selected.providerName}` : 'Settlement'}
        subtitle={selected ? selected.periodLabel : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Gross Booking Revenue</span>
                <span className="text-white font-semibold">₹{selected.grossAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Platform Commission</span>
                <span className="text-amber-300">- ₹{selected.commissionFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Refund Deductions</span>
                <span className="text-red-300">- ₹{selected.refundDeduction.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10 text-sm font-bold">
                <span className="text-white">Net Payable</span>
                <span className="text-[#38BDF8]">₹{selected.netPayable.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Bank Transfer / UTR Reference</label>
              <input
                value={utrDraft}
                onChange={(e) => setUtrDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 font-mono text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => markStatus(selected, 'PROCESSING', utrDraft)}
                className="px-4 py-2 rounded-xl bg-[#00AEEF]/20 border border-[#00AEEF]/40 text-[#38BDF8] font-bold"
              >
                Mark Processing
              </button>
              <button
                type="button"
                onClick={() => markStatus(selected, 'PAID', utrDraft)}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-[#010611] font-bold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 size={14} /> Mark Settled (PAID)
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>

      <AdminSlideOver
        open={createOpen}
        title="New Settlement Batch"
        subtitle="Net Payable is automatically computed server-side."
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            required
            placeholder="Provider Business Name"
            value={newForm.providerName}
            onChange={(e) => setNewForm({ ...newForm, providerName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <input
            required
            placeholder="Settlement Cycle Label"
            value={newForm.periodLabel}
            onChange={(e) => setNewForm({ ...newForm, periodLabel: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Gross (INR)</label>
              <input
                type="number"
                value={newForm.grossAmount}
                onChange={(e) => setNewForm({ ...newForm, grossAmount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Commission</label>
              <input
                type="number"
                value={newForm.commissionFee}
                onChange={(e) => setNewForm({ ...newForm, commissionFee: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">Refunds</label>
              <input
                type="number"
                value={newForm.refundDeduction}
                onChange={(e) => setNewForm({ ...newForm, refundDeduction: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#00AEEF] text-[#010611] text-xs font-bold"
          >
            Create Settlement Batch
          </button>
        </form>
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
