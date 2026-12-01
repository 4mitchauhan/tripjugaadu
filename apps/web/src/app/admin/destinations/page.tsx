'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, Sparkles, Trash2 } from 'lucide-react';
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
import { AdminDestination, PublishStatus } from '@/lib/admin/types';

const STATUS_OPTIONS: PublishStatus[] = ['DRAFT', 'REVIEW', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'];

const EMPTY_FORM: Partial<AdminDestination> = {
  name: '',
  slug: '',
  region: 'North India',
  state: '',
  category: 'Mountains',
  days: '4-5 Days',
  budgetApprox: '₹12,000 - ₹18,000',
  bestTime: 'Oct - Mar',
  coordinates: '',
  heroImage: '/images/destinations/spiti.jpg',
  description: '',
  highlights: ['Scenic Trails', 'Local Homestays'],
  featured: false,
  popular: false,
  inTripBuilder: true,
  sortOrder: 10,
  seoTitle: '',
  seoDescription: '',
  status: 'DRAFT',
};

export default function AdminDestinationsPage() {
  const [rows, setRows] = useState<AdminDestination[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminDestination | null>(null);
  const [form, setForm] = useState<Partial<AdminDestination>>(EMPTY_FORM);
  const [highlightsText, setHighlightsText] = useState('Scenic Trails, Local Homestays');
  const [deleteTarget, setDeleteTarget] = useState<AdminDestination | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminDestination[]>('destinations');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setHighlightsText('Scenic Trails, Local Homestays');
    setDrawerOpen(true);
  };

  const openEdit = (d: AdminDestination) => {
    setEditing(d);
    setForm(d);
    setHighlightsText((d.highlights || []).join(', '));
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      slug:
        form.slug?.trim() ||
        String(form.name || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      highlights: highlightsText
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    };

    const res = editing
      ? await patchEntityApi<AdminDestination>('destinations', { ...payload, id: editing.id })
      : await createEntityApi<AdminDestination>('destinations', payload);

    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Save failed.' });
      return;
    }
    setToast({
      type: 'success',
      text: editing ? `${form.name} updated.` : `${form.name} added to destinations.`,
    });
    setDrawerOpen(false);
    load();
  };

  const handleBulkPublish = async (ids: string[], status: PublishStatus) => {
    const res = await bulkPatchEntitiesApi('destinations', ids, { status });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Bulk update blocked.' });
      return;
    }
    setToast({ type: 'success', text: `Updated ${ids.length} destination(s) to ${status}.` });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteEntityApi('destinations', deleteTarget.id);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Delete blocked by RBAC.' });
    } else {
      setToast({ type: 'success', text: `${deleteTarget.name} archived & deleted.` });
      load();
    }
    setDeleteTarget(null);
  };

  const columns: AdminColumn<AdminDestination>[] = [
    {
      key: 'name',
      label: 'Destination',
      sortValue: (d) => d.name,
      render: (d) => (
        <div className="flex items-center gap-3">
          {d.heroImage && (
            <img
              src={d.heroImage}
              alt={d.name}
              className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
            />
          )}
          <div>
            <span className="font-semibold text-white block">{d.name}</span>
            <span className="text-[11px] text-[#94A3B8]">
              {d.state || d.region} • {d.category}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'budget',
      label: 'Duration & Budget',
      render: (d) => (
        <div>
          <span className="text-[#CBD5E1] block">{d.days}</span>
          <span className="text-[11px] text-[#38BDF8]">{d.budgetApprox}</span>
        </div>
      ),
    },
    {
      key: 'flags',
      label: 'Visibility',
      render: (d) => (
        <div className="flex flex-wrap gap-1">
          {d.featured && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#00AEEF]/20 text-[#38BDF8] border border-[#00AEEF]/35">
              Featured
            </span>
          )}
          {d.inTripBuilder && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              Trip Builder
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'order',
      label: 'Order',
      sortValue: (d) => d.sortOrder,
      render: (d) => <span className="font-mono text-xs text-[#CBD5E1]">#{d.sortOrder}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (d) => <AdminStatusBadge status={d.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (d) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(d)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
          >
            <Eye size={12} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(d)}
            aria-label={`Delete ${d.name}`}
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
      title="Destinations CMS"
      subtitle="Control curated destinations, homepage order, Trip Builder availability, and SEO metadata."
      resource="destinations"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} />
          Add Destination
        </button>
      }
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search destinations by name, state, region, or tags..."
        statusOptions={STATUS_OPTIONS}
        getStatus={(d) => d.status}
        exportFilename="tripjugaadu-destinations.csv"
        bulkActions={[
          { label: 'Publish Selected', onApply: (ids) => handleBulkPublish(ids, 'PUBLISHED') },
          { label: 'Unpublish Selected', onApply: (ids) => handleBulkPublish(ids, 'UNPUBLISHED'), destructive: true },
        ]}
      />

      <AdminSlideOver
        open={drawerOpen}
        title={editing ? `Edit ${editing.name}` : 'Create Destination'}
        subtitle="Changes publish directly to the TripJugaadu catalog API."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Destination Name *</label>
              <input
                required
                value={form.name || ''}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">URL Slug</label>
              <input
                value={form.slug || ''}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-name"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">State / Region</label>
              <input
                value={form.state || ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="Himachal Pradesh"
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
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Suggested Duration</label>
              <input
                value={form.days || ''}
                onChange={(e) => setForm({ ...form, days: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Approx Budget</label>
              <input
                value={form.budgetApprox || ''}
                onChange={(e) => setForm({ ...form, budgetApprox: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Best Time to Visit</label>
              <input
                value={form.bestTime || ''}
                onChange={(e) => setForm({ ...form, bestTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder ?? 10}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Hero Image URL</label>
            <input
              value={form.heroImage || ''}
              onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Highlights (comma-separated)</label>
            <input
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Editorial Description</label>
            <textarea
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
          </div>

          <div className="p-3 rounded-2xl border border-white/10 bg-white/[0.02] space-y-3">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#38BDF8] font-bold flex items-center gap-1.5">
              <Sparkles size={12} /> Publishing & SEO Controls
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-white">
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
                  checked={Boolean(form.popular)}
                  onChange={(e) => setForm({ ...form, popular: e.target.checked })}
                  className="accent-[#00AEEF]"
                />
                Popular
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
            <input
              value={form.seoTitle || ''}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              placeholder="SEO Meta Title"
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
            <input
              value={form.seoDescription || ''}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              placeholder="SEO Meta Description"
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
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
              Save Destination
            </button>
          </div>
        </form>
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This removes the destination from the public website and Trip Builder catalog. You can still inspect the removal event in Audit Logs."
        confirmLabel="Delete Destination"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
