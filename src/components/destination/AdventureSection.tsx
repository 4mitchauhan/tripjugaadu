'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Clock, ArrowRight, Flame, Sparkles } from 'lucide-react';
import { CityAdventure } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem } from '@/lib/tripCartTypes';

interface AdventureSectionProps {
  destinationName: string;
  adventures: CityAdventure[];
}

export default function AdventureSection({ destinationName, adventures }: AdventureSectionProps) {
  return (
    <section id="adventures" className="scroll-mt-24 py-16 md:py-20 bg-[#020612] text-[#F8FAFC]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Flame size={13} className="text-cyan-400" />
            <span>High Adrenaline</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Adventure Starts Here
          </h2>
          <div className="w-16 h-1 bg-cyan-400 rounded-full my-3" />
          <p className="text-slate-400 text-base leading-relaxed">
            From Grade IV rapids through Shivalik canyons to high-altitude fixed platform bungee jumping.
          </p>
        </div>

        {/* Responsive Visual Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {adventures.map((adv) => {
            const bookableItem: BookableItem = {
              id: `adv-${adv.id}`,
              type: 'activity',
              city: destinationName,
              title: adv.name,
              image: adv.image,
              price: adv.pricePerPerson,
              priceUnit: 'per person',
              duration: adv.duration,
              maxGuests: 8,
              description: adv.highlights.join(' • ')
            };

            const difficultyColor =
              adv.difficulty === 'Extreme'
                ? 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                : adv.difficulty === 'Moderate'
                ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';

            return (
              <div
                key={adv.id}
                className="group relative rounded-3xl overflow-hidden bg-[#07132B]/90 border border-white/10 hover:border-cyan-400/50 shadow-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(6,182,212,0.2)] flex flex-col justify-between min-h-[380px] sm:min-h-[420px] lg:min-h-[450px]"
              >
                {/* Image Container with Zoom */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={adv.image}
                    alt={adv.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/95 pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#020612] via-[#020612]/90 to-transparent pointer-events-none" />
                </div>

                {/* Top Visual HUD */}
                <div className="relative z-10 p-5 flex items-center justify-between gap-2 pointer-events-none">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border backdrop-blur-md shadow-md ${difficultyColor}`}>
                    {adv.difficulty}
                  </span>

                  <div className="flex items-center gap-2 pointer-events-auto">
                    <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-white font-mono font-bold text-xs">
                      {adv.priceDisplay}
                    </span>
                    <AddToTripButton item={bookableItem} variant="icon-only" />
                  </div>
                </div>

                <div className="flex-1 pointer-events-none" />

                {/* Bottom Content HUD */}
                <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end pointer-events-none">
                  {/* Rating & Location */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-cyan-400 text-xs font-bold tracking-widest uppercase">
                      {adv.location}
                    </span>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-xs font-bold text-white">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      <span>{adv.rating.toFixed(1)}</span>
                      <span className="text-slate-400 text-[10px]">({adv.reviewsCount})</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-display font-extrabold text-2xl uppercase tracking-tight text-white leading-tight mb-3 line-clamp-2">
                    {adv.name}
                  </h3>

                  {/* Visual Highlights Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    {adv.highlights.slice(0, 3).map((h, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-md border border-white/10 text-slate-200 text-[11px] font-medium"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  {/* Bottom Stats & Action Bar */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                      <Clock size={13} className="text-cyan-400" />
                      <span>{adv.duration}</span>
                    </div>

                    <Link
                      href={`/adventure/${adv.id}`}
                      className="inline-flex items-center gap-1.5 text-cyan-400 group-hover:text-cyan-300 text-xs font-bold tracking-wider uppercase transition-all duration-200 group-hover:gap-2.5"
                    >
                      EXPLORE <ArrowRight size={13} strokeWidth={2.5} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
