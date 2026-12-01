'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, UserCheck, UserX } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminCustomer } from '@/lib/admin/types';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadCustomers = useCallback(async () => {
    const res = await listEntitiesApi<AdminCustomer[]>('customers');
    if (res.ok && res.data) setCustomers(res.data);
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleToggleAccount = async (customer: AdminCustomer) => {
    const nextStatus = customer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const res = await patchEntityApi<AdminCustomer>('customers', {
      id: customer.id,
      status: nextStatus,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Action denied.' });
      return;
    }
    setToast({ type: 'success', text: `${customer.fullName} marked ${nextStatus}.` });
    if (res.data) setSelected(res.data);
    loadCustomers();
  };

  const columns: AdminColumn<AdminCustomer>[] = [
    {
      key: 'name',
      label: 'Customer',
      sortValue: (c) => c.fullName,
      render: (c) => (
        <div>
          <span className="font-semibold text-white block">{c.fullName}</span>
          <span className="text-[11px] text-[#94A3B8]">{c.email}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone & City',
      render: (c) => (
        <div>
          <span className="text-[#CBD5E1] block">{c.phone}</span>
          <span className="text-[11px] text-[#94A3B8]">{c.city}</span>
        </div>
      ),
    },
    {
      key: 'bookings',
      label: 'Bookings',
      sortValue: (c) => c.bookingsCount,
      render: (c) => (
        <div>
          <span className="font-semibold text-white">{c.bookingsCount} bookings</span>
          <span className="text-[11px] text-[#94A3B8] block">{c.savedTripsCount} trips saved</span>
        </div>
      ),
    },
    {
      key: 'spent',
      label: 'Total Spending',
      sortValue: (c) => c.totalSpent,
      render: (c) => (
        <span className="font-bold text-[#38BDF8] tabular-nums">
          ₹{c.totalSpent.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (c) => <AdminStatusBadge status={c.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (c) => (
        <button
          type="button"
          onClick={() => {
            setSelected(c);
            setNoteDraft(c.internalNotes || '');
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[#38BDF8] font-semibold"
        >
          <Eye size={13} /> Profile
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Customer Management"
      subtitle="View traveller profiles, spending, coupon usage, account status, and internal ops notes."
      resource="customers"
    >
      <AdminDataTable
        rows={customers}
        columns={columns}
        searchPlaceholder="Search customer name, email, city..."
        statusOptions={['ACTIVE', 'INACTIVE']}
        getStatus={(c) => c.status}
        exportFilename="tripjugaadu-customers.csv"
      />

      <AdminSlideOver
        open={Boolean(selected)}
        title={selected?.fullName || ''}
        subtitle={selected ? `${selected.email} • ${selected.phone}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <AdminStatusBadge status={selected.status} />
              <button
                type="button"
                onClick={() => handleToggleAccount(selected)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold border ${
                  selected.status === 'ACTIVE'
                    ? 'border-red-400/40 bg-red-500/10 text-red-200'
                    : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                }`}
              >
                {selected.status === 'ACTIVE' ? <UserX size={13} /> : <UserCheck size={13} />}
                <span>{selected.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Bookings', val: selected.bookingsCount },
                { label: 'Saved Trips', val: selected.savedTripsCount },
                { label: 'Enquiries', val: selected.enquiriesCount },
                { label: 'Total Spend', val: `₹${selected.totalSpent.toLocaleString('en-IN')}` },
              ].map((st) => (
                <div key={st.label} className="p-3 rounded-xl bg-[#010611]/70 border border-white/10">
                  <span className="text-[10px] text-[#94A3B8] block">{st.label}</span>
                  <span className="text-sm font-bold text-white mt-0.5 block">{st.val}</span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#010611]/70 border border-white/10 space-y-2">
              <div className="flex justify-between"><span className="text-[#94A3B8]">City</span><span className="text-white">{selected.city}</span></div>
              <div className="flex justify-between"><span className="text-[#94A3B8]">Joined</span><span className="text-white">{new Date(selected.joinedAt).toLocaleDateString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-[#94A3B8]">Refunds Issued</span><span className="text-white">₹{selected.refundsTotal.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-[#94A3B8]">Coupons Used</span><span className="text-[#38BDF8] font-mono">{selected.couponsUsed.join(', ') || 'None'}</span></div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Internal Customer Notes
              </label>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#010611] border border-white/15 text-white outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  const res = await patchEntityApi<AdminCustomer>('customers', {
                    id: selected.id,
                    internalNotes: noteDraft,
                  });
                  if (res.ok && res.data) {
                    setSelected(res.data);
                    setToast({ type: 'success', text: 'Customer note saved.' });
                    loadCustomers();
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#00AEEF] text-[#010611] font-bold"
              >
                Save Customer Note
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
