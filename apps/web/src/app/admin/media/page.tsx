'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, ImagePlus, Search, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import {
  AdminConfirmDialog,
  AdminSlideOver,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { createEntityApi, deleteEntityApi, listEntitiesApi } from '@/lib/admin/adminClientApi';
import { AdminMediaAsset } from '@/lib/admin/types';

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<AdminMediaAsset[]>([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    url: '/images/destinations/spiti.jpg',
    type: 'IMAGE' as AdminMediaAsset['type'],
    category: 'Destinations',
    dimensions: '1920x1080',
  });
  const [deleteTarget, setDeleteTarget] = useState<AdminMediaAsset | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminMediaAsset[]>('media');
    if (res.ok && res.data) setAssets(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEntityApi<AdminMediaAsset>('media', {
      ...form,
      uploadedAt: new Date().toISOString().slice(0, 10),
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Could not register media asset.' });
      return;
    }
    setToast({ type: 'success', text: `Added '${form.title}' to Media Library.` });
    setDrawerOpen(false);
    setForm({ ...form, title: '' });
    load();
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setToast({ type: 'info', text: `Copied ${url}` });
    } catch {
      setToast({ type: 'info', text: url });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteEntityApi('media', deleteTarget.id);
    if (res.ok) {
      setToast({ type: 'success', text: `Deleted ${deleteTarget.title}.` });
      load();
    }
    setDeleteTarget(null);
  };

  const filtered = assets.filter((a) => {
    if (typeFilter !== 'ALL' && a.type !== typeFilter) return false;
    if (query && !JSON.stringify(a).toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <AdminShell
      title="Media Library"
      subtitle="Central repository of travel photography, banners, videos, and brand logos."
      resource="media"
      actions={
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <ImagePlus size={14} />
          Register Asset
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, URL, or category..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'IMAGE', 'BANNER', 'VIDEO', 'LOGO'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                typeFilter === t
                  ? 'bg-[#00AEEF] text-[#010611] border-[#00AEEF]'
                  : 'bg-white/5 text-[#CBD5E1] border-white/15'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col"
          >
            <div className="h-40 bg-[#041024] relative overflow-hidden">
              <img
                src={asset.url}
                alt={asset.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 text-[10px] font-bold text-[#38BDF8] border border-white/15">
                {asset.type}
              </span>
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white truncate">{asset.title}</p>
                <p className="text-[11px] text-[#94A3B8]">
                  {asset.category} • {asset.dimensions}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => copyUrl(asset.url)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#00AEEF]/40 text-[11px] font-semibold text-white"
                >
                  <Copy size={11} /> Copy Path
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(asset)}
                  aria-label={`Delete ${asset.title}`}
                  className="p-1.5 rounded-lg border border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminSlideOver
        open={drawerOpen}
        title="Register Media Asset"
        subtitle="Add curated images, banners, or video paths to reuse across CMS & catalog."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <input
            required
            placeholder="Asset Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <input
            required
            placeholder="Relative or HTTPS Image URL"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as AdminMediaAsset['type'] })}
              className="px-3 py-2 rounded-xl bg-[#041024] border border-white/15 text-xs text-white"
            >
              {(['IMAGE', 'BANNER', 'VIDEO', 'LOGO'] as const).map((t) => (
                <option key={t} value={t} className="bg-[#041024]">
                  {t}
                </option>
              ))}
            </select>
            <input
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
          </div>
          <input
            placeholder="Dimensions (e.g. 1920x1080)"
            value={form.dimensions}
            onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#00AEEF] text-[#010611] text-xs font-bold"
          >
            Save Asset
          </button>
        </form>
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete '${deleteTarget?.title}'?`}
        description="Removes this reference from the Admin Media Library."
        confirmLabel="Delete Asset"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
