'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Backpack,
  Check,
  Heart,
  MapPin,
  Star,
} from 'lucide-react';
import { WishlistEntry } from '@/lib/auth/types';

interface WishlistCardProps {
  item: WishlistEntry;
  onRemove: (id: string) => void;
  onMoveToTrip?: (item: WishlistEntry) => { success: boolean; message: string };
  onBookNow?: (item: WishlistEntry) => void;
}

export function WishlistCard({
  item,
  onRemove,
  onMoveToTrip,
  onBookNow,
}: WishlistCardProps) {
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleMove = () => {
    if (!onMoveToTrip) return;
    const res = onMoveToTrip(item);
    if (res.success) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2400);
    }
  };

  return (
    <div className="group rounded-2xl overflow-hidden border border-white/10 hover:border-[#00AEEF]/35 bg-[#071B3A]/45 flex flex-col transition-all">
      <div className="relative h-44 w-full overflow-hidden bg-[#040E21]">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#010611]/35 via-transparent to-[#010611]/55" />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-md bg-[#010611]/75 backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
            {item.type}
          </span>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from wishlist`}
            title="Remove from wishlist"
            className="w-8 h-8 rounded-full bg-[#010611]/75 backdrop-blur-md border border-white/15 text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-colors"
          >
            <Heart size={14} className="fill-rose-400" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin size={12} className="text-[#00AEEF] shrink-0" aria-hidden="true" />
              <span className="truncate">{item.location}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-white font-semibold shrink-0">
              <Star size={11} className="fill-amber-400 text-amber-400" aria-hidden="true" />
              {item.rating}
            </span>
          </div>

          <Link href={item.href} className="block mt-1.5">
            <h3
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-semibold text-white group-hover:text-[#38BDF8] normal-case tracking-normal line-clamp-2 transition-colors"
            >
              {item.title}
            </h3>
          </Link>
        </div>

        <div className="space-y-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] text-[#94A3B8] block">Starting from</span>
              <span className="text-sm font-bold text-white tabular-nums">
                {item.startingPrice}
              </span>
            </div>
            <Link
              href={item.href}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8] hover:text-white transition-colors"
            >
              <span>View</span>
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {onMoveToTrip && (
              <button
                type="button"
                onClick={handleMove}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 hover:border-[#00AEEF]/45 text-xs font-semibold text-white transition-colors"
              >
                {addedFeedback ? (
                  <>
                    <Check size={13} className="text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">In Trip</span>
                  </>
                ) : (
                  <>
                    <Backpack size={13} className="text-[#38BDF8]" aria-hidden="true" />
                    <span>Move to Trip</span>
                  </>
                )}
              </button>
            )}

            {onBookNow ? (
              <button
                type="button"
                onClick={() => onBookNow(item)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
              >
                <span>Book Now</span>
              </button>
            ) : (
              <Link
                href={item.href}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
              >
                <span>Book Now</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
