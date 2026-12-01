'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Eye, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminConfirmDialog,
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import {
  createEntityApi,
  deleteEntityApi,
  listEntitiesApi,
  patchEntityApi,
} from '@/lib/admin/adminClientApi';
import { AdminPackage, AdminPackageDay, PublishStatus } from '@/lib/admin/types';

const STATUS_OPTIONS: PublishStatus[] = ['DRAFT', 'REVIEW', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'];

const EMPTY_PACKAGE: Partial<AdminPackage> = {
  name: '',
  slug: '',
  destination: 'Spiti Valley',
  durationLabel: '6D / 5N',
  image: '/images/destinations/spiti.jpg',
  description: '',
  price: 18500,
  discountPct: 5,
  activitiesIncluded: ['Monastery Circuit', 'Stargazing'],
  hotelsIncluded: ['Kaza Eco Lodge'],
  transportIncluded: 'Innova Crysta / Tempo Traveller',
  inclusions: ['Stay in boutique homestays', 'Breakfast & Dinner', 'Local Captain'],
  exclusions: ['Personal expenses', 'Permit fees if applicable'],
  pickupDrop: 'Chandigarh Airport / Railway Station',
  itinerary: [
    { dayNumber: 1, title: 'Arrival & Acclimatisation', summary: 'Scenic drive and evening orientation.' },
    { dayNumber: 2, title: 'High Altitude Villages', summary: 'Visit Key Monastery and Kibber.' },
  ],
  available: true,
  cancellationPolicy: 'Full refund up to 14 days prior; 50% up to 7 days prior.',
  seoTitle: '',
  seoDescription: '',
  featured: false,
  inTripBuilder: true,
  status: 'DRAFT',
};

export default function AdminPackagesPage() {
  const [rows, setRows] = useState<AdminPackage[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPackage | null>(null);
  const [form, setForm] = useState<Partial<AdminPackage>>(EMPTY_PACKAGE);
  const [inclusionsText, setInclusionsText] = useState('');
  const [exclusionsText, setExclusionsText] = useState('');
  const [itinerary, setItinerary] = useState<AdminPackageDay[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<AdminPackage | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminPackage[]>('packages');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_PACKAGE);
    setInclusionsText((EMPTY_PACKAGE.inclusions || []).join('\n'));
    setExclusionsText((EMPTY_PACKAGE.exclusions || []).join('\n'));
    setItinerary(EMPTY_PACKAGE.itinerary || []);
    setDrawerOpen(true);
  };

  const openEdit = (pkg: AdminPackage) => {
    setEditing(pkg);
    setForm(pkg);
    setInclusionsText((pkg.inclusions || []).join('\n'));
    setExclusionsText((pkg.exclusions || []).join('\n'));
    setItinerary(pkg.itinerary || []);
    setDrawerOpen(true);
  };

  const handleDuplicate = async (pkg: AdminPackage) => {
    const copyPayload = {
      ...pkg,
      id: undefined,
      name: `${pkg.name} (Copy)`,
      slug: `${pkg.slug}-copy-${Date.now().toString().slice(-4)}`,
      status: 'DRAFT',
    };
    const res = await createEntityApi<AdminPackage>('packages', copyPayload);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Could not duplicate package.' });
      return;
    }
    setToast({ type: 'success', text: `Duplicated '${pkg.name}' as DRAFT.` });
    load();
  };

  const addDay = () => {
    setItinerary((prev) => [
      ...prev,
      { dayNumber: prev.length + 1, title: `Day ${prev.length + 1} Exploration`, summary: '' },
    ]);
  };

  const updateDay = (idx: number, patch: Partial<AdminPackageDay>) => {
    setItinerary((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const removeDay = (idx: number) => {
    setItinerary((prev) =>
      prev.filter((_, i) => i !== idx).map((d, i) => ({ ...d, dayNumber: i + 1 }))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(form.price || 0) < 0) {
      setToast({ type: 'error', text: 'Package price cannot be negative.' });
      return;
    }
    const payload = {
      ...form,
      slug:
        form.slug?.trim() ||
        String(form.name || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      inclusions: inclusionsText.split('\n').map((x) => x.trim()).filter(Boolean),
      exclusions: exclusionsText.split('\n').map((x) => x.trim()).filter(Boolean),
      itinerary,
    };

    const res = editing
      ? await patchEntityApi<AdminPackage>('packages', { ...payload, id: editing.id })
      : await createEntityApi<AdminPackage>('packages', payload);

    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Save failed.' });
      return;
    }
    setToast({ type: 'success', text: `${form.name} saved.` });
    setDrawerOpen(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteEntityApi('packages', deleteTarget.id);
    if (!res.ok) setToast({ type: 'error', text: res.message || 'Delete failed.' });
    else {
      setToast({ type: 'success', text: `${deleteTarget.name} deleted.` });
      load();
    }
    setDeleteTarget(null);
  };

  const columns: AdminColumn<AdminPackage>[] = [
    {
      key: 'name',
      label: 'Trip Package',
      sortValue: (p) => p.name,
      render: (p) => (
        <div>
          <span className="font-semibold text-white block">{p.name}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {p.destination} • {p.durationLabel}
          </span>
        </div>
      ),
    },
    {
      key: 'itinerary',
      label: 'Day Plan',
      render: (p) => (
        <span className="text-xs text-[#CBD5E1]">
          {p.itinerary?.length || 0} days • {p.transportIncluded}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Package Price',
      sortValue: (p) => p.price,
      render: (p) => (
        <div>
          <span className="font-bold text-[#38BDF8] tabular-nums">
            ₹{p.price.toLocaleString('en-IN')}
          </span>
          {p.discountPct > 0 && (
            <span className="block text-[11px] text-emerald-300">-{p.discountPct}% discount</span>
          )}
        </div>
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
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
          >
            <Eye size={12} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => handleDuplicate(p)}
            title="Duplicate package as Draft"
            className="p-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[#CBD5E1]"
          >
            <Copy size={12} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(p)}
            aria-label={`Delete ${p.name}`}
            className="p-1.5 rounded-lg border border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/20"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell
      title="Trip Packages"
      subtitle="Build day-by-day expedition packages, inclusions/exclusions, SEO, and publication workflow."
      resource="packages"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} />
          Create Package
        </button>
      }
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search trip packages by name, destination, or duration..."
        statusOptions={STATUS_OPTIONS}
        getStatus={(p) => p.status}
        exportFilename="tripjugaadu-packages.csv"
      />

      <AdminSlideOver
        open={drawerOpen}
        title={editing ? `Edit ${editing.name}` : 'New Trip Package'}
        subtitle="Configure multi-day itinerary, transport, pricing, and public visibility."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Package Name *</label>
              <input
                required
                value={form.name || ''}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Destination *</label>
              <input
                required
                value={form.destination || ''}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Duration Label</label>
              <input
                value={form.durationLabel || ''}
                onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
                placeholder="6D / 5N"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Price (INR) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.price ?? 0}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Pickup / Drop</label>
              <input
                value={form.pickupDrop || ''}
                onChange={(e) => setForm({ ...form, pickupDrop: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Transport</label>
              <input
                value={form.transportIncluded || ''}
                onChange={(e) => setForm({ ...form, transportIncluded: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-white/[0.02] space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#38BDF8] font-bold">
                Day-by-Day Itinerary ({itinerary.length} Days)
              </p>
              <button
                type="button"
                onClick={addDay}
                className="px-2.5 py-1 rounded-lg bg-[#00AEEF]/20 text-[#38BDF8] text-[11px] font-bold"
              >
                + Add Day
              </button>
            </div>
            {itinerary.map((day, idx) => (
              <div key={idx} className="p-2.5 rounded-xl border border-white/10 bg-[#041024] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#38BDF8]">Day {day.dayNumber}</span>
                  <button
                    type="button"
                    onClick={() => removeDay(idx)}
                    className="text-[10px] text-red-300 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <input
                  value={day.title}
                  onChange={(e) => updateDay(idx, { title: e.target.value })}
                  placeholder="Day Title"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={day.summary}
                  onChange={(e) => updateDay(idx, { summary: e.target.value })}
                  placeholder="Day itinerary summary"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Inclusions (1 per line)</label>
              <textarea
                rows={3}
                value={inclusionsText}
                onChange={(e) => setInclusionsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Exclusions (1 per line)</label>
              <textarea
                rows={3}
                value={exclusionsText}
                onChange={(e) => setExclusionsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-2xl border border-white/10 bg-white/[0.02] text-xs text-white">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.available)}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
                className="accent-[#00AEEF]"
              />
              Available
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="accent-[#00AEEF]"
              />
              Featured
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.inTripBuilder)}
                onChange={(e) => setForm({ ...form, inTripBuilder: e.target.checked })}
                className="accent-[#00AEEF]"
              />
              Trip Builder
            </label>
            <select
              value={form.status || 'DRAFT'}
              onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
              className="px-2.5 py-1.5 rounded-lg bg-[#041024] border border-white/15 text-xs text-white"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s} className="bg-[#041024]">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
            >
              Save Package
            </button>
          </div>
        </form>
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This deletes the package permanently from TripJugaadu."
        confirmLabel="Delete Package"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
