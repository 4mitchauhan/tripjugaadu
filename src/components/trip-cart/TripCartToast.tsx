'use client';

import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';

export function TripCartToast() {
  const { toastMessage, clearToast } = useTripCart();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-[#07132B]/95 border border-cyan-400/40 text-white px-4 py-3 shadow-2xl backdrop-blur-xl flex items-center gap-3 animate-bounceShort"
    >
      <CheckCircle2 size={18} className="text-cyan-400 shrink-0" />
      <span className="text-xs font-semibold leading-snug">{toastMessage}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        className="text-white/50 hover:text-white ml-1 shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  );
}
