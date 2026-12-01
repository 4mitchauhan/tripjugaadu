'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminStatusBadge, AdminToastBanner } from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import {
  AdminActivity,
  AdminDestination,
  AdminHotel,
  AdminPackage,
} from '@/lib/admin/types';

interface TripBuilderSnapshot {
  destinations: AdminDestination[];
  activities: AdminActivity[];
  hotels: AdminHotel[];
  packages: AdminPackage[];
}

export default function AdminTripBuilderPage() {
  const [data, setData] = useState<TripBuilderSnapshot | null>(null);
  const [tab, setTab] = useState<'destinations' | 'activities' | 'hotels' | 'packages'>('activities');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<TripBuilderSnapshot>('trip-builder');
    if (res.ok && res.data) setData(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFlag = async (
    resource: 'destinations' | 'activities' | 'hotels' | 'packages',
    id: string,
    field: 'inTripBuilder' | 'featured' | 'available',
    nextVal: boolean
  ) => {
    const res = await patchEntityApi(resource, { id, [field]: nextVal });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Permission denied.' });
      return;
    }
    setToast({ type: 'success', text: `Updated Trip Builder flag (${field} = ${nextVal}).` });
    load();
  };

  const currentItems = data ? data[tab] : [];

  return (
    <AdminShell
      title="Trip Builder Inventory Control"
      subtitle="Control which destinations, stays, activities, and packages populate the interactive Trip Builder."
      resource="trip-builder"
    >
      <div className="flex flex-wrap gap-2 mb-5">
        {(['destinations', 'activities', 'hotels', 'packages'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-bold capitalize border transition-colors ${
              tab === t
                ? 'bg-[#00AEEF] text-[#010611] border-[#00AEEF]'
                : 'bg-white/5 text-[#CBD5E1] border-white/15 hover:border-white/30'
            }`}
          >
            {t} ({data ? data[t].length : 0})
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2 text-xs text-[#94A3B8]">
          <SlidersHorizontal size={14} className="text-[#38BDF8]" />
          Live toggles write directly to `/api/catalog` consumed by the public website Trip Builder.
        </div>

        <div className="divide-y divide-white/5">
          {currentItems.map((item) => {
            const hasAvailable = 'available' in item;
            return (
              <div
                key={item.id}
                className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-white/[0.02]"
              >
                <div className="min-w-[200px]">
                  <span className="font-semibold text-white text-xs block">{item.name}</span>
                  <span className="text-[11px] text-[#94A3B8]">
                    {'destination' in item ? item.destination : 'state' in item ? item.state : ''}
                    {'price' in item ? ` • ₹${Number(item.price).toLocaleString('en-IN')}` : ''}
                    {'pricePerNight' in item ? ` • ₹${Number(item.pricePerNight).toLocaleString('en-IN')}/night` : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <AdminStatusBadge status={item.status} />

                  <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.inTripBuilder}
                      onChange={(e) => toggleFlag(tab, item.id, 'inTripBuilder', e.target.checked)}
                      className="accent-[#00AEEF]"
                    />
                    In Trip Builder
                  </label>

                  <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.featured}
                      onChange={(e) => toggleFlag(tab, item.id, 'featured', e.target.checked)}
                      className="accent-[#00AEEF]"
                    />
                    Featured
                  </label>

                  {hasAvailable && (
                    <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean((item as AdminActivity | AdminHotel | AdminPackage).available)}
                        onChange={(e) => toggleFlag(tab, item.id, 'available', e.target.checked)}
                        className="accent-[#00AEEF]"
                      />
                      Bookable
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
