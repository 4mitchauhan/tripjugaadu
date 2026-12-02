'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Heart } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { WishlistEntry } from '@/lib/auth/types';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { WishlistCard } from '@/components/dashboard/WishlistCard';
import { CardGridSkeleton, EmptyState } from '@/components/dashboard/States';

const WISHLIST_FILTERS: { id: 'all' | WishlistEntry['type']; label: string }[] = [
  { id: 'all', label: 'All Saved' },
  { id: 'destination', label: 'Destinations' },
  { id: 'stay', label: 'Hotels & Stays' },
  { id: 'adventure', label: 'Adventures' },
  { id: 'experience', label: 'Activities' },
];

export default function WishlistPage() {
  const router = useRouter();
  const { wishlist, isHydrated, removeWishlistItem, moveWishlistToTrip } =
    useAccountData();
  const [filter, setFilter] = useState<'all' | WishlistEntry['type']>('all');
  const [toast, setToast] = useState('');

  const items =
    filter === 'all' ? wishlist : wishlist.filter((w) => w.type === filter);

  const handleMoveToTrip = (entry: WishlistEntry) => {
    const res = moveWishlistToTrip(entry);
    if (res.success) {
      setToast(`${entry.title} added to your Trip Builder.`);
      setTimeout(() => setToast(''), 2800);
    }
    return res;
  };

  const handleBookNow = (entry: WishlistEntry) => {
    moveWishlistToTrip(entry);
    router.push('/trip-builder');
  };

  return (
    <DashboardShell
      title="Saved Wishlist"
      subtitle="Move saved destinations, stays, and activities directly into Trip Builder or book immediately."
    >
      {toast && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 flex items-center gap-2 text-xs text-emerald-200"
        >
          <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {WISHLIST_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filter === f.id
                ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                : 'bg-[#071B3A]/45 border-white/12 text-[#94A3B8] hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!isHydrated ? (
        <CardGridSkeleton count={3} />
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <WishlistCard
              key={item.id}
              item={item}
              onRemove={removeWishlistItem}
              onMoveToTrip={handleMoveToTrip}
              onBookNow={handleBookNow}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Heart size={22} />}
          title="Nothing saved yet."
          description="Save hotels, adventures, and experiences you want to remember."
          ctaLabel="Explore TripJugaadu"
          ctaHref="/explore"
        />
      )}
    </DashboardShell>
  );
}
