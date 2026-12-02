'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';

interface MobileCheckoutBarProps {
  totalPayable: number;
  itemCount: number;
  canCheckout: boolean;
  formatPrice: (amount: number) => string;
  onContinue: () => void;
}

export function MobileCheckoutBar({
  totalPayable,
  itemCount,
  canCheckout,
  formatPrice,
  onContinue
}: MobileCheckoutBarProps) {
  if (itemCount === 0) return null;

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#071B3A]/95 backdrop-blur-xl border-t border-[var(--border-color)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div>
          <span className="text-lg font-bold text-[#F8FAFC] tabular-nums block leading-tight">
            {formatPrice(totalPayable)}
          </span>
          <span className="text-xs text-[#94A3B8]">
            Total • {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        <button
          type="button"
          disabled={!canCheckout}
          onClick={onContinue}
          className={`px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
            canCheckout
              ? 'bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611]'
              : 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
          }`}
        >
          <span>Continue</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
