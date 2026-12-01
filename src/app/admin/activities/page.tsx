'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminConfirmDialog,
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import {
  bulkPatchEntitiesApi,
  createEntityApi,
  deleteEntityApi,
  listEntitiesApi,
  patchEntityApi,
} from '@/lib/admin/adminClientApi';
import { AdminActivity, PublishStatus } from '@/lib/admin/types';

const STATUS_OPTIONS: PublishStatus[] = ['DRAFT', 'REVIEW', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'];

const EMPTY_ACTIVITY: Partial<AdminActivity> = {
  name: '',
  slug: '',
  category: 'Trekking',
  destination: 'Rishikesh',
  providerName: 'Himalayan Trail Guides',
  description: '',
  image: '/images/adventures/rafting.jpg',
  price: 2500,
  discountPct: 0,
  duration: '3 Hours',
  capacity: 12,
  available: true,
  minAge: 14,
  difficulty: 'Moderate',
  safetyInfo: 'Certified gear and briefed local guide included.',
  meetingPoint: 'Base Camp Reception',
  cancellationPolicy: 'Free cancellation up to 24 hours prior.',
  featured: false,
  inTripBuilder: true,
  sortOrder: 10,
  status: 'DRAFT',
};

export default function AdminActivitiesPage() {
  const [rows, setRows] = useState<AdminActivity[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminActivity | null>(null);
  const [form, setForm] = useState<Partial<AdminActivity>>(EMPTY_ACTIVITY);
  const [deleteTarget, setDeleteTarget] = useState<AdminActivity | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminActivity[]>('activities');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_ACTIVITY);
    setDrawerOpen(true);
  };

  const openEdit = (a: AdminActivity) => {
    setEditing(a);
    setForm(a);
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(form.price || 0) < 0) {
      setToast({ type: 'error', text: 'Price cannot be negative.' });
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
    };
    const res = editing
      ? await patchEntityApi<AdminActivity>('activities', { ...payload, id: editing.id })
      : await createEntityApi<AdminActivity>('activities', payload);

    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Save failed.' });
      return;
    }
    setToast({
      type: 'success',
      text: editing ? `${form.name} updated across public catalog.` : `${form.name} created.`,
    });
    setDrawerOpen(false);
    load();
  };

  const handleBulkAction = async (ids: string[], updates: Record<string, unknown>, label: string) => {
    const res = await bulkPatchEntitiesApi('activities', ids, updates);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Bulk action failed.' });
      return;
    }
    setToast({ type: 'success', text: `${label} (${ids.length} activities).` });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteEntityApi('activities', deleteTarget.id);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Delete failed.' });
    } else {
      setToast({ type: 'success', text: `${deleteTarget.name} removed.` });
      load();
    }
    setDeleteTarget(null);
  };

  const columns: AdminColumn<AdminActivity>[] = [
    {
      key: 'name',
      label: 'Activity',
      sortValue: (a) => a.name,
      render: (a) => (
        <div className="flex items-center gap-3">
          {a.image && (
            <img
              src={a.image}
              alt={a.name}
              className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
            />
          )}
          <div>
            <span className="font-semibold text-white block">{a.name}</span>
            <span className="text-[11px] text-[#94A3B8]">
              {a.destination} • {a.category}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'provider',
      label: 'Provider & Difficulty',
      render: (a) => (
        <div>
          <span className="text-[#CBD5E1] block">{a.providerName}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {a.difficulty} • {a.duration} • Cap {a.capacity}
          </span>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      sortValue: (a) => a.price,
      render: (a) => (
        <div>
          <span className="font-bold text-[#38BDF8] tabular-nums">
            ₹{a.price.toLocaleString('en-IN')}
          </span>
          {a.discountPct > 0 && (
            <span className="block text-[11px] text-emerald-300">-{a.discountPct}% off</span>
          )}
        </div>
      ),
    },
    {
      key: 'availability',
      label: 'Booking Flow',
      render: (a) => (
        <div className="space-y-1">
          <span
            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              a.available
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                : 'bg-red-500/15 text-red-300 border-red-400/30'
            }`}
          >
            {a.available ? 'Available' : 'Paused'}
          </span>
          {a.inTripBuilder && (
            <span className="block text-[10px] text-[#38BDF8]">Trip Builder Active</span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (a) => <AdminStatusBadge status={a.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (a) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(a)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
          >
            <Eye size={12} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(a)}
            aria-label={`Delete ${a.name}`}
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
      title="Activities & Adventures"
      subtitle="Pricing, capacity, safety requirements, Trip Builder inclusion, and publish status."
      resource="activities"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} />
          Add Activity
        </button>
      }
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search activities by title, destination, provider, or difficulty..."
        statusOptions={STATUS_OPTIONS}
        getStatus={(a) => a.status}
        exportFilename="tripjugaadu-activities.csv"
        bulkActions={[
          {
            label: 'Publish Selected',
            onApply: (ids) => handleBulkAction(ids, { status: 'PUBLISHED', available: true }, 'Published'),
          },
          {
            label: 'Disable from Booking',
            onApply: (ids) => handleBulkAction(ids, { available: false, status: 'UNPUBLISHED' }, 'Disabled'),
            destructive: true,
          },
        ]}
      />

      <AdminSlideOver
        open={drawerOpen}
        title={editing ? `Edit ${editing.name}` : 'Create Activity'}
        subtitle="Price and availability changes reflect live on TripJugaadu catalog & Trip Builder."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Activity Name *</label>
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
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Category</label>
              <input
                value={form.category || ''}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Provider Name</label>
              <input
                value={form.providerName || ''}
                onChange={(e) => setForm({ ...form, providerName: e.target.value })}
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
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Discount (%)</label>
              <input
                type="number"
                min={0}
                max={90}
                value={form.discountPct ?? 0}
                onChange={(e) => setForm({ ...form, discountPct: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Duration</label>
              <input
                value={form.duration || ''}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Max Capacity</label>
              <input
                type="number"
                min={1}
                value={form.capacity ?? 10}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Min Age</label>
              <input
                type="number"
                min={0}
                value={form.minAge ?? 12}
                onChange={(e) => setForm({ ...form, minAge: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Difficulty</label>
              <input
                value={form.difficulty || ''}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <input
            value={form.image || ''}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="Image URL"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <input
            value={form.meetingPoint || ''}
            onChange={(e) => setForm({ ...form, meetingPoint: e.target.value })}
            placeholder="Meeting Point"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <textarea
            rows={2}
            value={form.safetyInfo || ''}
            onChange={(e) => setForm({ ...form, safetyInfo: e.target.value })}
            placeholder="Safety Requirements & Gear Included"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <textarea
            rows={2}
            value={form.cancellationPolicy || ''}
            onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
            placeholder="Cancellation Policy"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />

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
              Save Activity
            </button>
          </div>
        </form>
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.name}?`}
        description="Deleting an activity removes it permanently from the catalog and Trip Builder."
        confirmLabel="Delete Activity"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
