'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Calendar, MapPin, Backpack } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';

interface TripBuilderCTAProps {
  cityName: string;
  heroImage?: string;
}

export default function TripBuilderCTA({
  cityName,
  heroImage = 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=85'
}: TripBuilderCTAProps) {
  const { itemCount, cityGroups, subtotal } = useTripCart();

  return (
    <section
      id="trip-builder-section"
      className="py-20 sm:py-24 relative overflow-hidden bg-[#010611] border-t border-b border-white/10"
    >
      {/* Subtle Background Canvas matching rest of website */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
        <img
          src={heroImage}
          alt={cityName}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#010611] via-[#010611]/85 to-[#010611]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-5xl">
        <div className="rounded-3xl p-8 sm:p-12 md:p-14 bg-[#07132B]/85 border border-white/12 shadow-2xl backdrop-blur-xl flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Left Narrative & Status */}
          <div className="max-w-xl text-left space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-widest uppercase">
              <Backpack size={13} className="text-cyan-400" />
              <span>Unified Trip Builder</span>
            </span>

            <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white leading-[0.95]">
              Ready to plan {cityName}?
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal">
              {itemCount > 0
                ? `You currently have ${itemCount} ${itemCount === 1 ? 'item' : 'items'} across ${cityGroups.length} ${cityGroups.length === 1 ? 'city' : 'cities'} (₹${subtotal.toLocaleString('en-IN')} subtotal). Set your dates and check out in one place.`
                : `Combine stays, adventures, and experiences across ${cityName} and other Indian destinations in a single organized trip.`}
            </p>

            {/* Clean Inline Highlights (No Extra Buttons) */}
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-cyan-400" /> City-grouped itinerary
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} className="text-cyan-400" /> Smart date checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-400" /> Single checkout
              </span>
            </div>
          </div>

          {/* Right: Single Clickable Link to Trip Builder */}
          <div className="shrink-0">
            <Link
              href={`/trip-builder?destination=${encodeURIComponent(cityName)}`}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_25px_rgba(56,189,248,0.35)] inline-flex items-center justify-center gap-2.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>
                {itemCount > 0 ? `Open Trip Builder (${itemCount})` : 'Open Trip Builder'}
              </span>
              <ArrowRight size={16} strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
