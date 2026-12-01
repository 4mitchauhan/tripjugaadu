'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRightLeft, Check, Eye, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminEnquiry, AdminProvider } from '@/lib/admin/types';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [selected, setSelected] = useState<AdminEnquiry | null>(null);
  const [reassignId, setReassignId] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadData = useCallback(async () => {
    const [eRes, pRes] = await Promise.all([
      listEntitiesApi<AdminEnquiry[]>('enquiries'),
      listEntitiesApi<AdminProvider[]>('providers'),
    ]);
    if (eRes.ok && eRes.data) setEnquiries(eRes.data);
    if (pRes.ok && pRes.data) setProviders(pRes.data);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateEnquiry = async (payload: Record<string, unknown>, message: string) => {
    const res = await patchEntityApi<AdminEnquiry>('enquiries', payload);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Update blocked.' });
      return;
    }
    setToast({ type: 'success', text: message });
    if (res.data) setSelected(res.data);
    loadData();
  };

  const columns: AdminColumn<AdminEnquiry>[] = [
    {
      key: 'ref',
      label: 'Enquiry ID',
      sortValue: (e) => e.enquiryRef,
      render: (e) => <span className="font-mono font-bold text-[#38BDF8]">{e.enquiryRef}</span>,
    },
    {
      key: 'customer',
      label: 'Customer',
      sortValue: (e) => e.customerName,
      render: (e) => (
        <div>
          <span className="font-semibold text-white block">{e.customerName}</span>
          <span className="text-[11px] text-[#94A3B8]">{e.guests} guests · {e.requestedDate}</span>
        </div>
      ),
    },
    {
      key: 'service',
      label: 'Requested Service',
      render: (e) => (
        <div className="max-w-[240px]">
          <span className="text-white block truncate">{e.serviceTitle}</span>
          <span className="text-[11px] text-[#94A3B8]">{e.destination}</span>
        </div>
      ),
    },
    {
      key: 'provider',
      label: 'Assigned Provider',
      render: (e) => <span className="text-[#CBD5E1]">{e.providerName}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortValue: (e) => e.status,
      render: (e) => <AdminStatusBadge status={e.status} />,
    },
    {
      key: 'actions',
      label: 'Manage',
      render: (e) => (
        <button
          type="button"
          onClick={() => {
            setSelected(e);
            setReassignId(e.providerId);
            setAdminNotes(e.adminNotes || '');
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[#38BDF8] font-semibold"
        >
          <Eye size={13} /> Manage
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Enquiry Management"
      subtitle="Customer enquiry → Provider accept/reject → Reassign operator or convert into booking."
      resource="enquiries"
    >
      <AdminDataTable
        rows={enquiries}
        columns={columns}
        searchPlaceholder="Search enquiry ID, customer, destination..."
        statusOptions={['PROVIDER_PENDING', 'ACCEPTED', 'CONVERTED', 'REJECTED']}
        getStatus={(e) => e.status}
        exportFilename="tripjugaadu-enquiries.csv"
      />

      <AdminSlideOver
        open={Boolean(selected)}
        title={selected ? `Enquiry ${selected.enquiryRef}` : ''}
        subtitle={selected ? selected.serviceTitle : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <AdminStatusBadge status={selected.status} />
              <span className="text-[#94A3B8]">
                SLA Deadline: {new Date(selected.responseDeadline).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#010611]/75 border border-white/10 space-y-1.5">
              <p className="text-white font-semibold">
                {selected.customerName} ({selected.customerPhone} · {selected.customerEmail})
              </p>
              <p className="text-[#CBD5E1]">{selected.requestedDetails}</p>
              <p className="text-[#94A3B8] pt-1">
                Provider response: <span className="text-white">{selected.providerResponse || 'Pending'}</span>
              </p>
            </div>

            {/* Admin Actions */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  updateEnquiry(
                    { id: selected.id, status: 'ACCEPTED', providerResponse: 'Approved by Admin Desk' },
                    'Enquiry accepted — ready for payment.'
                  )
                }
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-semibold"
              >
                <Check size={13} /> Accept Enquiry
              </button>
              <button
                type="button"
                onClick={() =>
                  updateEnquiry(
                    { id: selected.id, status: 'CONVERTED' },
                    'Enquiry converted to active booking flow.'
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#00AEEF] text-[#010611] font-bold"
              >
                Convert to Booking
              </button>
              <button
                type="button"
                onClick={() =>
                  updateEnquiry(
                    { id: selected.id, status: 'REJECTED' },
                    'Enquiry closed as rejected.'
                  )
                }
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-400/35 text-red-200 font-semibold"
              >
                <X size={13} /> Close / Reject
              </button>
            </div>

            {/* Reassign Provider */}
            <div className="space-y-2 pt-3 border-t border-white/10">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Reassign to Another Verified Provider
              </label>
              <div className="flex gap-2">
                <select
                  value={reassignId}
                  onChange={(e) => setReassignId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#010611] border border-white/15 text-white"
                >
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.businessName} ({p.location})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const target = providers.find((p) => p.id === reassignId);
                    if (!target) return;
                    updateEnquiry(
                      {
                        id: selected.id,
                        providerId: target.id,
                        providerName: target.businessName,
                        status: 'PROVIDER_PENDING',
                      },
                      `Reassigned enquiry to ${target.businessName}.`
                    );
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold"
                >
                  <ArrowRightLeft size={13} /> Reassign
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Internal Admin Notes
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#010611] border border-white/15 text-white outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  updateEnquiry(
                    { id: selected.id, adminNotes },
                    'Enquiry admin notes updated.'
                  )
                }
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold"
              >
                Save Notes
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
