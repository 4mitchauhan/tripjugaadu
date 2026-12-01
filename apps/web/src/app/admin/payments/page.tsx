'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Percent, ShieldCheck } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminCommissionRule, AdminPayment } from '@/lib/admin/types';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [rules, setRules] = useState<AdminCommissionRule[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const [pRes, rRes] = await Promise.all([
      listEntitiesApi<AdminPayment[]>('payments'),
      listEntitiesApi<AdminCommissionRule[]>('commissions'),
    ]);
    if (pRes.ok && pRes.data) setPayments(pRes.data);
    if (rRes.ok && rRes.data) setRules(rRes.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateRule = async (rule: AdminCommissionRule, field: 'commissionPct' | 'convenienceFeePct' | 'gstPct', val: number) => {
    if (val < 0 || val > 50) {
      setToast({ type: 'error', text: 'Percentage must be between 0% and 50%.' });
      return;
    }
    const res = await patchEntityApi<AdminCommissionRule>('commissions', {
      id: rule.id,
      [field]: val,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Finance permission required to update fee rules.' });
      return;
    }
    setToast({ type: 'success', text: `Updated ${rule.scopeLabel} (${field} = ${val}%).` });
    load();
  };

  const columns: AdminColumn<AdminPayment>[] = [
    {
      key: 'txn',
      label: 'Gateway Ref & Booking',
      sortValue: (p) => p.transactionId,
      render: (p) => (
        <div>
          <span className="font-mono font-bold text-[#38BDF8] block">{p.transactionId}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {p.bookingRef} • {p.customerName}
          </span>
        </div>
      ),
    },
    {
      key: 'method',
      label: 'Gateway & Method',
      render: (p) => (
        <div>
          <span className="text-white block">{p.gateway}</span>
          <span className="text-[11px] text-[#94A3B8]">{p.method}</span>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount & Breakdown',
      sortValue: (p) => p.amount,
      render: (p) => (
        <div>
          <span className="font-bold text-white tabular-nums block">
            ₹{p.amount.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-[#94A3B8]">
            Comm ₹{p.commission.toLocaleString('en-IN')} • Tax ₹{p.taxes.toLocaleString('en-IN')}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Payment Status',
      render: (p) => <AdminStatusBadge status={p.status} />,
    },
    {
      key: 'date',
      label: 'Processed At',
      render: (p) => <span className="text-xs text-[#94A3B8]">{p.createdAt.slice(0, 10)}</span>,
    },
  ];

  const totalCollected = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((acc, p) => acc + p.amount, 0);
  const totalCommission = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((acc, p) => acc + p.commission, 0);

  return (
    <AdminShell
      title="Payments, Taxes & Commissions"
      subtitle="Verified gateway references (PCI-safe, zero card data stored) and platform fee/GST matrix."
      resource="payments"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] font-semibold">Successful Volume</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">
            ₹{totalCollected.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] font-semibold">Platform Commission</p>
          <p className="text-2xl font-bold text-[#38BDF8] mt-1 tabular-nums">
            ₹{totalCommission.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 flex items-center gap-3">
          <ShieldCheck size={20} className="text-emerald-300 shrink-0" />
          <p className="text-xs text-emerald-100">
            Razorpay / Stripe gateway tokens only. Raw PAN/CVV or card numbers are never stored.
          </p>
        </div>
      </div>

      <AdminDataTable
        rows={payments}
        columns={columns}
        searchPlaceholder="Search transactions by gateway ref, booking, or customer..."
        statusOptions={['SUCCESS', 'PENDING', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED']}
        getStatus={(p) => p.status}
        exportFilename="tripjugaadu-payments.csv"
      />

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Percent size={16} className="text-[#38BDF8]" />
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal"
          >
            Commission, Convenience Fee & GST Rules
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rules.map((r) => (
            <div key={r.id} className="p-4 rounded-xl border border-white/10 bg-[#041024] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-white block">{r.scopeLabel}</span>
                  <span className="text-[10px] text-[#94A3B8] uppercase tracking-wider">{r.scopeType}</span>
                </div>
                <AdminStatusBadge status={r.active ? 'ACTIVE' : 'INACTIVE'} />
              </div>
              <p className="text-[11px] text-[#94A3B8]">{r.notes}</p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Commission %</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    defaultValue={r.commissionPct}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val !== r.commissionPct) updateRule(r, 'commissionPct', val);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Convenience %</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    defaultValue={r.convenienceFeePct}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val !== r.convenienceFeePct) updateRule(r, 'convenienceFeePct', val);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">GST %</label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    defaultValue={r.gstPct}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val !== r.gstPct) updateRule(r, 'gstPct', val);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-white text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
