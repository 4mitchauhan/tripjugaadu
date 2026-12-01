'use client';

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { WishlistEntry } from '@/lib/auth/types';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { WishlistCard } from '@/components/dashboard/WishlistCard';
import { EmptyState } from '@/components/dashboard/States';

const WISHLIST_FILTERS: { id: 'all' | WishlistEntry['type']; label: string }[] = [
  { id: 'all', label: 'All Saved' },
  { id: 'destination', label: 'Destinations' },
  { id: 'stay', label: 'Hotels & Stays' },
  { id: 'adventure', label: 'Adventures' },
  { id: 'experience', label: 'Activities' },
];

export default function WishlistPage() {
  const { wishlist, removeWishlistItem } = useAccountData();
  const [filter, setFilter] = useState<'all' | WishlistEntry['type']>('all');

  const items =
    filter === 'all' ? wishlist : wishlist.filter((w) => w.type === filter);

  return (
    <DashboardShell
      title="Saved Wishlist"
      subtitle="Keep destinations, stays, adventures, and experiences ready for your next itinerary."
    >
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

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <WishlistCard
              key={item.id}
              item={item}
              onRemove={removeWishlistItem}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Heart size={22} />}
          title="Your wishlist is waiting for an adventure."
          description="Bookmark breathtaking regions, glass cabins, and trails while exploring TripJugaadu."
          ctaLabel="Explore TripJugaadu"
          ctaHref="/explore"
        />
      )}
    </DashboardShell>
  );
}
