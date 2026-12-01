'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Plus, Power, Trash2 } from 'lucide-react';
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
import { AdminCoupon } from '@/lib/admin/types';

const EMPTY_COUPON: Partial<AdminCoupon> = {
  code: '',
  discountType: 'PERCENTAGE',
  discountValue: 10,
  maxDiscount: 2000,
  minBookingValue: 5000,
  startDate: '2026-12-01',
  expiryDate: '2027-03-31',
  usageLimit: 200,
  perUserLimit: 1,
  timesUsed: 0,
  applicableDestinations: ['ALL'],
  active: true,
};

export default function AdminCouponsPage() {
  const [rows, setRows] = useState<AdminCoupon[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [form, setForm] = useState<Partial<AdminCoupon>>(EMPTY_COUPON);
  const [destText, setDestText] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState<AdminCoupon | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminCoupon[]>('coupons');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_COUPON);
    setDestText('ALL');
    setDrawerOpen(true);
  };

  const openEdit = (c: AdminCoupon) => {
    setEditing(c);
    setForm(c);
    setDestText((c.applicableDestinations || ['ALL']).join(', '));
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = String(form.code || '').trim().toUpperCase();
    if (!code) {
      setToast({ type: 'error', text: 'Coupon code is required.' });
      return;
    }
    const payload = {
      ...form,
      code,
      applicableDestinations: destText.split(',').map((x) => x.trim()).filter(Boolean),
    };
    const res = editing
      ? await patchEntityApi<AdminCoupon>('coupons', { ...payload, id: editing.id })
      : await createEntityApi<AdminCoupon>('coupons', payload);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Failed to save coupon.' });
      return;
    }
    setToast({ type: 'success', text: `Promo code ${code} saved & synced to checkout.` });
    setDrawerOpen(false);
    load();
  };

  const toggleActive = async (c: AdminCoupon) => {
    const res = await patchEntityApi<AdminCoupon>('coupons', { id: c.id, active: !c.active });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Action denied.' });
      return;
    }
    setToast({ type: 'success', text: `${c.code} ${!c.active ? 'activated' : 'disabled'}.` });
    load();
  };

  const duplicateCoupon = async (c: AdminCoupon) => {
    const res = await createEntityApi<AdminCoupon>('coupons', {
      ...c,
      id: undefined,
      code: `${c.code}_2`,
      timesUsed: 0,
      active: false,
    });
    if (res.ok) {
      setToast({ type: 'success', text: `Created ${c.code}_2 as inactive draft.` });
      load();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteEntityApi('coupons', deleteTarget.id);
    if (res.ok) {
      setToast({ type: 'success', text: `Coupon ${deleteTarget.code} deleted.` });
      load();
    }
    setDeleteTarget(null);
  };

  const columns: AdminColumn<AdminCoupon>[] = [
    {
      key: 'code',
      label: 'Coupon Code',
      sortValue: (c) => c.code,
      render: (c) => (
        <div>
          <span className="font-mono font-bold text-[#38BDF8] text-xs">{c.code}</span>
          <span className="block text-[11px] text-[#94A3B8]">
            Destinations: {(c.applicableDestinations || ['ALL']).join(', ')}
          </span>
        </div>
      ),
    },
    {
      key: 'discount',
      label: 'Discount Rule',
      render: (c) => (
        <div>
          <span className="text-white font-semibold">
            {c.discountType === 'PERCENTAGE'
              ? `${c.discountValue}% off (up to ₹${c.maxDiscount})`
              : `Flat ₹${c.discountValue} off`}
          </span>
          <span className="block text-[11px] text-[#94A3B8]">
            Min booking ₹{c.minBookingValue.toLocaleString('en-IN')}
          </span>
        </div>
      ),
    },
    {
      key: 'usage',
      label: 'Usage & Validity',
      render: (c) => (
        <div>
          <span className="text-white tabular-nums">
            {c.timesUsed} / {c.usageLimit} used
          </span>
          <span className="block text-[11px] text-[#94A3B8]">
            {c.startDate} → {c.expiryDate}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'State',
      render: (c) => <AdminStatusBadge status={c.active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleActive(c)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
          >
            <Power size={12} />
            {c.active ? 'Disable' : 'Enable'}
          </button>
          <button
            type="button"
            onClick={() => openEdit(c)}
            className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 text-[11px] font-semibold text-white"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => duplicateCoupon(c)}
            title="Duplicate Coupon"
            className="p-1.5 rounded-lg border border-white/15 bg-white/5 text-[#CBD5E1]"
          >
            <Copy size={12} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(c)}
            className="p-1.5 rounded-lg border border-red-400/20 bg-red-500/10 text-red-300"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell
      title="Coupons & Offers"
      subtitle="Create promo codes synced live to public Trip Builder & booking checkout."
      resource="coupons"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} />
          Create Coupon
        </button>
      }
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search promo codes or destinations..."
        statusOptions={['ACTIVE', 'INACTIVE']}
        getStatus={(c) => (c.active ? 'ACTIVE' : 'INACTIVE')}
        exportFilename="tripjugaadu-coupons.csv"
      />

      <AdminSlideOver
        open={drawerOpen}
        title={editing ? `Edit Coupon ${editing.code}` : 'Create Promo Code'}
        subtitle="Active coupons become immediately redeemable by travellers on checkout."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Coupon Code *</label>
              <input
                required
                value={form.code || ''}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="WINTER20"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs font-mono text-white uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Discount Type</label>
              <select
                value={form.discountType || 'PERCENTAGE'}
                onChange={(e) => setForm({ ...form, discountType: e.target.value as 'PERCENTAGE' | 'FIXED' })}
                className="w-full px-3 py-2 rounded-xl bg-[#041024] border border-white/15 text-xs text-white"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (INR)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Discount Value</label>
              <input
                type="number"
                min={1}
                required
                value={form.discountValue ?? 10}
                onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Max Discount Cap (INR)</label>
              <input
                type="number"
                min={0}
                value={form.maxDiscount ?? 0}
                onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Min Booking Value (INR)</label>
              <input
                type="number"
                min={0}
                value={form.minBookingValue ?? 0}
                onChange={(e) => setForm({ ...form, minBookingValue: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Total Usage Limit</label>
              <input
                type="number"
                min={1}
                value={form.usageLimit ?? 100}
                onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Start Date</label>
              <input
                type="date"
                value={form.startDate || ''}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Expiry Date</label>
              <input
                type="date"
                value={form.expiryDate || ''}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
              Applicable Destinations (comma-separated, or ALL)
            </label>
            <input
              value={destText}
              onChange={(e) => setDestText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.active)}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="accent-[#00AEEF]"
            />
            Coupon Active Immediately
          </label>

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
              Save Coupon
            </button>
          </div>
        </form>
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.code}?`}
        description="Travellers will no longer be able to apply this coupon code."
        confirmLabel="Delete Coupon"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
