'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, ArrowRight } from 'lucide-react';

export function EmptyTripState() {
  return (
    <div className="max-w-lg mx-auto my-12 rounded-2xl bg-[#071B3A]/45 border border-[var(--border-color)] p-8 sm:p-12 text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-[#00AEEF]/10 border border-[#00AEEF]/25 flex items-center justify-center text-[#38BDF8] mx-auto">
        <Compass size={28} />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#F8FAFC] normal-case font-sans">
          Your trip is empty
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-sm mx-auto">
          Start building your trip by exploring destinations, stays and experiences.
        </p>
      </div>

      <div className="pt-1">
        <Link
          href="/explore"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-sm font-semibold transition-colors"
        >
          <span>Explore Destinations</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
