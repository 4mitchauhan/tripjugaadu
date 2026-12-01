'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';

interface StickyTripBarProps {
  cityName: string;
}

export default function StickyTripBar({ cityName }: StickyTripBarProps) {
  const [visible, setVisible] = useState(false);
  const { itemCount, grandTotal, openDrawer } = useTripCart();

  useEffect(() => {
    const handleScroll = () => {
      // Show when scrolled down past hero (approx 550px)
      if (window.scrollY > 550) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <aside
      aria-label="Floating Trip Summary"
      className="fixed bottom-5 inset-x-0 z-40 px-4 pointer-events-none flex justify-center animate-fade-in-up"
    >
      <div className="pointer-events-auto max-w-xl w-full rounded-2xl bg-slate-950/95 border border-sky-500/40 shadow-2xl backdrop-blur-xl p-3 sm:p-3.5 flex items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-3 min-w-0 pl-1">
          <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center shrink-0">
            <Sparkles size={16} className="text-sky-400" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold truncate">
              Exploring {cityName}
            </h4>
            <p className="text-[11px] text-slate-400 truncate">
              {itemCount > 0 
                ? `${itemCount} item${itemCount > 1 ? 's' : ''} added • ₹${grandTotal.toLocaleString('en-IN')}`
                : 'Mix stays & adventures in 1 trip'}
            </p>
          </div>
        </div>

        <button
          onClick={openDrawer}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 shadow-lg shadow-sky-500/25 transition-all duration-200 hover:scale-[1.02]"
        >
          <ShoppingBag size={14} />
          <span>{itemCount > 0 ? `My Trip (${itemCount})` : 'Build Trip'}</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </aside>
  );
}
