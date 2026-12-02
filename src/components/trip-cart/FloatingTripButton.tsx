'use client';

import React, { useEffect, useState } from 'react';
import { Compass, ShoppingBag, ArrowRight } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';

interface FloatingTripButtonProps {
  variant?: 'floating' | 'navbar';
  className?: string;
}

export function FloatingTripButton({
  variant = 'floating',
  className = ''
}: FloatingTripButtonProps) {
  const { itemCount, cityGroups, grandTotal, openDrawer, isDrawerOpen } = useTripCart();
  const [bump, setBump] = useState(false);

  // Trigger bounce animation when item count updates
  useEffect(() => {
    if (itemCount > 0) {
      setBump(true);
      const timer = setTimeout(() => setBump(false), 400);
      return () => clearTimeout(timer);
    }
  }, [itemCount]);

  if (variant === 'navbar') {
    return (
      <button
        type="button"
        onClick={openDrawer}
        aria-label={`Open Trip Cart, ${itemCount} items across ${cityGroups.length} destinations`}
        className={`relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 border ${
          itemCount > 0
            ? 'bg-cyan-500/10 border-cyan-400/40 text-cyan-300 hover:bg-cyan-500 hover:text-black hover:border-cyan-400'
            : 'bg-white/5 border-white/10 text-white/70 hover:text-white hover:bg-white/10'
        } ${className}`}
      >
        <ShoppingBag size={15} className={bump ? 'scale-125 transition-transform' : 'transition-transform'} />
        <span>Trip Cart</span>
        {itemCount > 0 && (
          <span
            className={`min-w-5 h-5 px-1 rounded-full bg-cyan-400 text-black text-[10px] font-black flex items-center justify-center transition-transform ${
              bump ? 'scale-125' : 'scale-100'
            }`}
          >
            {itemCount}
          </span>
        )}
      </button>
    );
  }

  // Floating variant (Bottom-right, especially prominent on mobile/tablets)
  // Hide if drawer is already open so it doesn't overlap
  if (isDrawerOpen) return null;

  return (
    <aside
      aria-label="Trip Cart Shortcut"
      className={`fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 sm:right-5 md:bottom-8 md:right-8 z-40 print:hidden ${className}`}
    >
      <button
        type="button"
        onClick={openDrawer}
        aria-label={`Open Trip Cart: ${itemCount} items across ${cityGroups.length} destinations`}
        className={`group relative flex items-center gap-3 px-4 py-3 rounded-full shadow-2xl backdrop-blur-xl border transition-all duration-300 ${
          itemCount > 0
            ? 'bg-gradient-to-r from-[#07132B]/95 to-[#0b2447]/95 border-cyan-400/40 text-white shadow-cyan-500/20 hover:scale-105 hover:border-cyan-300'
            : 'bg-black/85 border-white/15 text-white/80 hover:text-white hover:border-cyan-400/50 hover:bg-black'
        } ${bump ? 'scale-110 shadow-cyan-400/40' : 'scale-100'}`}
      >
        <div className="relative flex items-center justify-center">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              itemCount > 0
                ? 'bg-cyan-500 text-black'
                : 'bg-white/10 text-white group-hover:bg-cyan-500 group-hover:text-black'
            }`}
          >
            {itemCount > 0 ? (
              <ShoppingBag size={18} strokeWidth={2.3} />
            ) : (
              <Compass size={18} strokeWidth={2} />
            )}
          </div>

          {itemCount > 0 && (
            <span
              className={`absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-emerald-400 text-black text-[10px] font-black flex items-center justify-center border-2 border-[#07132B] shadow-md transition-transform duration-300 ${
                bump ? 'scale-130' : 'scale-100'
              }`}
            >
              {itemCount}
            </span>
          )}
        </div>

        <div className="text-left pr-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              My Trip
            </span>
            {itemCount > 0 && (
              <span className="text-[10px] text-cyan-300 font-medium">
                ({itemCount} {itemCount === 1 ? 'item' : 'items'} · {cityGroups.length}{' '}
                {cityGroups.length === 1 ? 'dest' : 'dests'})
              </span>
            )}
          </div>
          <div className="text-[11px] text-white/60 group-hover:text-white/80 font-mono transition-colors">
            {itemCount > 0 ? `₹${(grandTotal ?? 0).toLocaleString('en-IN')}` : 'Plan & Cart'}
          </div>
        </div>

        <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-white/60 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all">
          <ArrowRight size={13} />
        </div>
      </button>
    </aside>
  );
}
