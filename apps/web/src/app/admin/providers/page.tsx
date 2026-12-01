'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Eye, FileCheck2, PauseCircle, Plus, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import {
  createEntityApi,
  listEntitiesApi,
  patchEntityApi,
} from '@/lib/admin/adminClientApi';
import { AdminProvider, ProviderStatus } from '@/lib/admin/types';

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [selected, setSelected] = useState<AdminProvider | null>(null);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    location: '',
    category: 'Adventure Operator',
    description: '',
  });
  const [notesDraft, setNotesDraft] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadProviders = useCallback(async () => {
    const res = await listEntitiesApi<AdminProvider[]>('providers');
    if (res.ok && res.data) setProviders(res.data);
  }, []);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  const handleStatusChange = async (provider: AdminProvider, status: ProviderStatus) => {
    const res = await patchEntityApi<AdminProvider>('providers', {
      id: provider.id,
      status,
      notes: notesDraft || provider.notes,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Permission denied.' });
      return;
    }
    setToast({ type: 'success', text: `${provider.businessName} → ${status}` });
    if (res.data) setSelected(res.data);
    loadProviders();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEntityApi<AdminProvider>('providers', {
      ...newForm,
      services: [],
      documents: [],
      bankAccountSummary: 'Pending KYC',
      listingsCount: 0,
      bookingsCount: 0,
      revenue: 0,
      rating: 5.0,
      status: 'PENDING',
      notes: 'Added by admin.',
      appliedAt: new Date().toISOString(),
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Failed to add provider.' });
      return;
    }
    setToast({ type: 'success', text: 'Provider onboarded to pending KYC queue.' });
    setCreating(false);
    setNewForm({
      businessName: '',
      ownerName: '',
      email: '',
      phone: '',
      location: '',
      category: 'Adventure Operator',
      description: '',
    });
    loadProviders();
  };

  const columns: AdminColumn<AdminProvider>[] = [
    {
      key: 'business',
      label: 'Provider Business',
      sortValue: (p) => p.businessName,
      render: (p) => (
        <div>
          <span className="font-semibold text-white block">{p.businessName}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {p.ownerName} • {p.location}
          </span>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (p) => <span className="text-[#CBD5E1]">{p.category}</span>,
    },
    {
      key: 'metrics',
      label: 'Listings / Bookings',
      sortValue: (p) => p.revenue,
      render: (p) => (
        <div>
          <span className="text-white font-semibold block">
            ₹{p.revenue.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-[#94A3B8]">
            {p.listingsCount} listings · {p.bookingsCount} bookings · ★{p.rating}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortValue: (p) => p.status,
      render: (p) => <AdminStatusBadge status={p.status} />,
    },
    {
      key: 'actions',
      label: 'Workflow',
      render: (p) => (
        <button
          type="button"
          onClick={() => {
            setSelected(p);
            setNotesDraft(p.notes || '');
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[#38BDF8] font-semibold"
        >
          <Eye size={13} /> Review KYC
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Provider & Vendor Management"
      subtitle="Verify operator KYC documents, payout bank summaries, and approve marketplace vendors."
      resource="providers"
      actions={
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} /> Add Provider
        </button>
      }
    >
      <AdminDataTable
        rows={providers}
        columns={columns}
        searchPlaceholder="Search business name, owner, region..."
        statusOptions={['PENDING', 'VERIFIED', 'SUSPENDED', 'REJECTED']}
        getStatus={(p) => p.status}
        exportFilename="tripjugaadu-providers.csv"
      />

      {/* Provider KYC SlideOver */}
      <AdminSlideOver
        open={Boolean(selected)}
        title={selected?.businessName || ''}
        subtitle={selected ? `${selected.ownerName} • ${selected.location}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <AdminStatusBadge status={selected.status} />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleStatusChange(selected, 'VERIFIED')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-semibold"
                >
                  <Check size={13} /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(selected, 'SUSPENDED')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 font-semibold"
                >
                  <PauseCircle size={13} /> Suspend
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(selected, 'REJECTED')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 font-semibold"
                >
                  <X size={13} /> Reject
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#010611]/75 border border-white/10 space-y-2">
              <p className="text-white">{selected.description}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[#CBD5E1]">
                <span>Email: {selected.email}</span>
                <span>Phone: {selected.phone}</span>
                <span>Bank: {selected.bankAccountSummary}</span>
                <span>Rating: ★{selected.rating}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Compliance &amp; KYC Documents
              </span>
              {selected.documents.length === 0 ? (
                <p className="text-[#94A3B8]">No documents uploaded yet.</p>
              ) : (
                selected.documents.map((doc) => (
                  <div key={doc.refNo} className="p-3 rounded-xl bg-[#010611]/70 border border-white/10 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-white">
                      <FileCheck2 size={14} className="text-[#00AEEF]" />
                      {doc.label}: <code className="font-mono text-[#38BDF8]">{doc.refNo}</code>
                    </span>
                    <AdminStatusBadge status={doc.verified ? 'VERIFIED' : 'PENDING'} />
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Approval / Audit Notes
              </label>
              <textarea
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#010611] border border-white/15 text-white outline-none"
              />
              <button
                type="button"
                onClick={() => handleStatusChange(selected, selected.status)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold"
              >
                Save Notes
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>

      {/* Add Provider Drawer */}
      <AdminSlideOver
        open={creating}
        title="Onboard New Provider"
        subtitle="Creates a vendor account in the KYC approval workflow."
        onClose={() => setCreating(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {[
            { key: 'businessName', label: 'Business Name', placeholder: 'Garhwal Alpine Tours' },
            { key: 'ownerName', label: 'Owner Full Name', placeholder: 'Dev Negi' },
            { key: 'email', label: 'Email', placeholder: 'ops@garhwal.in' },
            { key: 'phone', label: 'Phone', placeholder: '+91 98180 12345' },
            { key: 'location', label: 'City / State', placeholder: 'Rishikesh, Uttarakhand' },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-[#94A3B8] mb-1">{f.label}</label>
              <input
                type="text"
                required
                value={(newForm as any)[f.key]}
                onChange={(e) => setNewForm({ ...newForm, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-white outline-none"
              />
            </div>
          ))}
          <button type="submit" className="w-full py-3 rounded-xl bg-[#00AEEF] text-[#010611] font-bold text-sm">
            Create Provider Record
          </button>
        </form>
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
