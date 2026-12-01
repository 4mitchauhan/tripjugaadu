'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, Plus, Trash2 } from 'lucide-react';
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
import { AdminHotel, PublishStatus } from '@/lib/admin/types';

const STATUS_OPTIONS = ['PENDING_APPROVAL', 'DRAFT', 'REVIEW', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'];

const EMPTY_HOTEL: Partial<AdminHotel> = {
  name: '',
  slug: '',
  propertyType: 'Homestay',
  ownerProvider: 'Spiti Heritage Stays',
  location: '',
  destination: 'Spiti Valley',
  image: '/images/stays/spiti-lodge.jpg',
  description: '',
  amenities: ['Mountain View', 'Hot Water', 'Wi-Fi', 'Home-cooked Meals'],
  roomTypes: ['Deluxe Room', 'Family Suite'],
  roomCapacity: 6,
  pricePerNight: 3800,
  available: true,
  checkInTime: '13:00',
  checkOutTime: '11:00',
  cancellationPolicy: 'Free cancellation up to 48 hours before check-in.',
  contactPhone: '+91 98160 00001',
  rating: 4.7,
  verified: false,
  featured: false,
  inTripBuilder: true,
  status: 'PENDING_APPROVAL',
};

export default function AdminHotelsPage() {
  const [rows, setRows] = useState<AdminHotel[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminHotel | null>(null);
  const [form, setForm] = useState<Partial<AdminHotel>>(EMPTY_HOTEL);
  const [amenitiesText, setAmenitiesText] = useState('');
  const [roomsText, setRoomsText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AdminHotel | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminHotel[]>('hotels');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_HOTEL);
    setAmenitiesText((EMPTY_HOTEL.amenities || []).join(', '));
    setRoomsText((EMPTY_HOTEL.roomTypes || []).join(', '));
    setDrawerOpen(true);
  };

  const openEdit = (h: AdminHotel) => {
    setEditing(h);
    setForm(h);
    setAmenitiesText((h.amenities || []).join(', '));
    setRoomsText((h.roomTypes || []).join(', '));
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(form.pricePerNight || 0) < 0) {
      setToast({ type: 'error', text: 'Price per night cannot be negative.' });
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
      amenities: amenitiesText.split(',').map((x) => x.trim()).filter(Boolean),
      roomTypes: roomsText.split(',').map((x) => x.trim()).filter(Boolean),
    };
    const res = editing
      ? await patchEntityApi<AdminHotel>('hotels', { ...payload, id: editing.id })
      : await createEntityApi<AdminHotel>('hotels', payload);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Save failed.' });
      return;
    }
    setToast({ type: 'success', text: `${form.name} saved.` });
    setDrawerOpen(false);
    load();
  };

  const approveAndPublish = async (hotel: AdminHotel) => {
    const res = await patchEntityApi<AdminHotel>('hotels', {
      id: hotel.id,
      verified: true,
      available: true,
      status: 'PUBLISHED',
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Approval denied.' });
      return;
    }
    setToast({ type: 'success', text: `${hotel.name} verified and published.` });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteEntityApi('hotels', deleteTarget.id);
    if (!res.ok) setToast({ type: 'error', text: res.message || 'Delete failed.' });
    else {
      setToast({ type: 'success', text: `${deleteTarget.name} removed.` });
      load();
    }
    setDeleteTarget(null);
  };

  const columns: AdminColumn<AdminHotel>[] = [
    {
      key: 'name',
      label: 'Stay / Property',
      sortValue: (h) => h.name,
      render: (h) => (
        <div className="flex items-center gap-3">
          {h.image && (
            <img
              src={h.image}
              alt={h.name}
              className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
            />
          )}
          <div>
            <span className="font-semibold text-white block">{h.name}</span>
            <span className="text-[11px] text-[#94A3B8]">
              {h.propertyType} • {h.destination}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'owner',
      label: 'Host / Provider',
      render: (h) => (
        <div>
          <span className="text-[#CBD5E1] block">{h.ownerProvider}</span>
          <span className="text-[11px] text-[#94A3B8]">{h.location}</span>
        </div>
      ),
    },
    {
      key: 'rate',
      label: 'Nightly Rate',
      sortValue: (h) => h.pricePerNight,
      render: (h) => (
        <div>
          <span className="font-bold text-[#38BDF8] tabular-nums">
            ₹{h.pricePerNight.toLocaleString('en-IN')}/night
          </span>
          <span className="block text-[11px] text-[#94A3B8]">{h.roomCapacity} rooms</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Verification & Status',
      render: (h) => (
        <div className="flex flex-col gap-1 items-start">
          <AdminStatusBadge status={h.status} />
          <span className="text-[10px] text-[#94A3B8]">
            {h.verified ? 'Verified Host' : 'Awaiting Verification'}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (h) => (
        <div className="flex items-center gap-1.5">
          {h.status !== 'PUBLISHED' && (
            <button
              type="button"
              onClick={() => approveAndPublish(h)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/30"
            >
              <CheckCircle2 size={12} />
              Approve
            </button>
          )}
          <button
            type="button"
            onClick={() => openEdit(h)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
          >
            <Eye size={12} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(h)}
            aria-label={`Delete ${h.name}`}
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
      title="Hotels & Stays"
      subtitle="Verify boutique stays, homestays, cottages, and manage pricing & check-in policies."
      resource="hotels"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Plus size={14} />
          Add Stay Property
        </button>
      }
    >
      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search stays by name, location, destination, or host..."
        statusOptions={STATUS_OPTIONS}
        getStatus={(h) => h.status}
        exportFilename="tripjugaadu-hotels.csv"
        bulkActions={[
          {
            label: 'Approve & Publish',
            onApply: async (ids) => {
              const res = await bulkPatchEntitiesApi('hotels', ids, { verified: true, status: 'PUBLISHED' });
              if (res.ok) {
                setToast({ type: 'success', text: `Approved & published ${ids.length} stay(s).` });
                load();
              }
            },
          },
          {
            label: 'Unpublish Selected',
            destructive: true,
            onApply: async (ids) => {
              const res = await bulkPatchEntitiesApi('hotels', ids, { status: 'UNPUBLISHED' });
              if (res.ok) {
                setToast({ type: 'info', text: `Unpublished ${ids.length} stay(s).` });
                load();
              }
            },
          },
        ]}
      />

      <AdminSlideOver
        open={drawerOpen}
        title={editing ? `Edit ${editing.name}` : 'Add Stay / Hotel'}
        subtitle="Manage property metadata, verification badge, amenities, and nightly tariff."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Property Name *</label>
              <input
                required
                value={form.name || ''}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Property Type</label>
              <select
                value={form.propertyType || 'Homestay'}
                onChange={(e) => setForm({ ...form, propertyType: e.target.value as AdminHotel['propertyType'] })}
                className="w-full px-3 py-2 rounded-xl bg-[#041024] border border-white/15 text-xs text-white"
              >
                {(['Hotel', 'Homestay', 'Resort', 'Hostel', 'Camp', 'Villa'] as const).map((t) => (
                  <option key={t} value={t} className="bg-[#041024]">
                    {t}
                  </option>
                ))}
              </select>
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
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Location / Village</label>
              <input
                value={form.location || ''}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Owner / Provider</label>
              <input
                value={form.ownerProvider || ''}
                onChange={(e) => setForm({ ...form, ownerProvider: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Price / Night (INR) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.pricePerNight ?? 0}
                onChange={(e) => setForm({ ...form, pricePerNight: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Check-in Time</label>
              <input
                value={form.checkInTime || '13:00'}
                onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Check-out Time</label>
              <input
                value={form.checkOutTime || '11:00'}
                onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <input
            value={form.image || ''}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="Primary Image URL"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <input
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
            placeholder="Amenities (comma-separated)"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <input
            value={roomsText}
            onChange={(e) => setRoomsText(e.target.value)}
            placeholder="Room Types (comma-separated)"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <textarea
            rows={2}
            value={form.cancellationPolicy || ''}
            onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
            placeholder="Cancellation policy"
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-2xl border border-white/10 bg-white/[0.02] text-xs text-white">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.verified)}
                onChange={(e) => setForm({ ...form, verified: e.target.checked })}
                className="accent-[#00AEEF]"
              />
              Verified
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
              value={form.status || 'PENDING_APPROVAL'}
              onChange={(e) => setForm({ ...form, status: e.target.value as AdminHotel['status'] })}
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
              Save Stay
            </button>
          </div>
        </form>
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This permanently removes the property from Stay listings and Trip Builder."
        confirmLabel="Delete Stay"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
