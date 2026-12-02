'use client';

import React, { useState } from 'react';
import { Flame, Star, X, MapPin, ArrowRight } from 'lucide-react';
import { CityAdventure } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem, resolveDestinationMeta } from '@/lib/tripCartTypes';

interface AdventureWorldProps {
  destinationName: string;
  adventures: CityAdventure[];
}

export default function AdventureWorld({ destinationName, adventures }: AdventureWorldProps) {
  const [selectedAdventure, setSelectedAdventure] = useState<CityAdventure | null>(null);
  // Ensure we have at least 6 adventures with fallbacks
  const list = adventures.length >= 6 ? adventures : [
    ...adventures,
    {
      id: 'adv-def-1',
      name: 'Whitewater River Rafting',
      location: `${destinationName} Rapids`,
      difficulty: 'Moderate' as const,
      duration: '16 KM • 3 Hours',
      pricePerPerson: 999,
      priceDisplay: '₹999',
      rating: 4.9,
      reviewsCount: 320,
      image: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80',
      vibeTag: 'Top Thrill 🔥',
      highlights: ['Grade III–IV Rapids', 'Cliff Jumping at Halfway', 'GoPro HD Video Included'],
      description: 'Battle turbulent Himalayan rapids accompanied by certified river guides and rescue kayakers.',
    },
    {
      id: 'adv-def-2',
      name: 'Fixed Platform Bungee Jump',
      location: 'Mohanchatti Canyon',
      difficulty: 'Extreme' as const,
      duration: '83 Meters Freefall',
      pricePerPerson: 3550,
      priceDisplay: '₹3,550',
      rating: 4.8,
      reviewsCount: 280,
      image: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=800&q=80',
      vibeTag: 'Extreme Drop ⚡',
      highlights: ['India’s highest fixed platform', 'Jump certificate & badge', 'Spectator deck'],
      description: 'Leap into empty space above the river valley from a cantilever steel platform.',
    },
    {
      id: 'adv-def-3',
      name: 'High Ridge Tandem Paragliding',
      location: 'Overlook Ridge',
      difficulty: 'Easy' as const,
      duration: '25 Mins Flight',
      pricePerPerson: 3200,
      priceDisplay: '₹3,200',
      rating: 4.9,
      reviewsCount: 190,
      image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80',
      vibeTag: 'Soaring 🦅',
      highlights: ['Panoramic Himalayan views', 'Tandem master pilot', 'Smooth field landing'],
      description: 'Catch warm thermals high above deodar forests and river bends.',
    },
    {
      id: 'adv-def-4',
      name: 'Giant Canyon Swing',
      location: 'Cantilever Gorge',
      difficulty: 'Extreme' as const,
      duration: '1.5 Hours',
      pricePerPerson: 3550,
      priceDisplay: '₹3,550',
      rating: 4.8,
      reviewsCount: 140,
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
      vibeTag: 'Free Swing 🌪️',
      highlights: ['Huge pendulum arc', 'Tandem or solo', 'Extreme rush'],
      description: 'Experience an exhilarating giant pendulum swing over a rocky gorge.',
    },
    {
      id: 'adv-def-5',
      name: 'Wilderness River Kayaking',
      location: 'Ganga Confluence',
      difficulty: 'Moderate' as const,
      duration: '4 Hours Clinic',
      pricePerPerson: 1800,
      priceDisplay: '₹1,800',
      rating: 4.7,
      reviewsCount: 95,
      image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80',
      vibeTag: 'Paddle Master 🛶',
      highlights: ['Rolling technique clinic', 'Individual whitewater kayak', 'Certified instructor'],
      description: 'Master the art of reading river lines, eddy turns, and whitewater rolls.',
    },
    {
      id: 'adv-def-6',
      name: 'Hidden Waterfall Gorge Trek',
      location: 'Secret Canyon Pass',
      difficulty: 'Easy' as const,
      duration: '3 Hours',
      pricePerPerson: 650,
      priceDisplay: '₹650',
      rating: 4.8,
      reviewsCount: 210,
      image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=600&q=80',
      vibeTag: 'Emerald Pool 🌊',
      highlights: ['Limestone rock pools', 'Natural freshwater splash', 'Cave shrine visit'],
      description: 'Hike through shaded jungle trails to pristine limestone waterfall basins.',
    },
  ];

  // 1 LARGE
  const featured = list[0];
  // 2 MEDIUM
  const medium1 = list[1];
  const medium2 = list[2];
  // 3 SMALL
  const smallItems = list.slice(3, 6);

  const destMeta = resolveDestinationMeta(destinationName);

  const toBookable = (adv: CityAdventure): BookableItem => ({
    id: `adv-${adv.id}`,
    itemId: adv.id,
    itemType: 'ADVENTURE',
    type: 'adventure',
    destinationId: destMeta.destinationId,
    destinationName: destMeta.destinationName,
    city: destMeta.destinationName,
    title: adv.name,
    image: adv.image,
    price: adv.pricePerPerson,
    priceUnit: 'per person',
    duration: adv.duration,
    maxGuests: 8,
    description: adv.highlights.join(' • '),
  });

  return (
    <section id="adventures" className="scroll-mt-24 py-14 sm:py-20 bg-[#020612] text-[#F8FAFC] relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        {/* Section Header */}
        <div className="mb-10 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-2">
            <Flame size={13} className="text-cyan-400" />
            <span>Adventures</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white mb-2">
            Activities in {destinationName}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl">
            Browse outdoor activities and add your favourites to a custom trip.
          </p>
        </div>

        {/* ── ASYMMETRIC GRID: 1 LARGE + 2 MEDIUM ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-6">
          {/* 1 LARGE FEATURED ADVENTURE (7 Columns) */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-slate-900 border border-white/15 hover:border-cyan-400/50 shadow-2xl transition-all duration-300 flex flex-col justify-between group">
            {/* Top Large Photo */}
            <button type="button" onClick={() => setSelectedAdventure(featured)} aria-label={`View ${featured.name}`} className="relative h-72 sm:h-96 w-full overflow-hidden text-left">
              <img
                src={featured.image}
                alt={featured.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

              {/* Floating Rating Top-Right */}
              <span className="absolute top-4 right-4 z-10">
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300 shadow-md">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  <span>{featured.rating}</span>
                  <span className="text-slate-400 font-normal">({featured.reviewsCount})</span>
                </span>
              </span>

              {/* Top-Left Badge */}
              <span className="absolute top-4 left-4 z-10">
                <span className="px-3 py-1.5 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-400/40 text-cyan-300 text-xs font-black uppercase tracking-wider">
                  ⭐ Featured Adventure
                </span>
              </span>
            </button>

            {/* Bottom Content Split */}
            <div className="p-6 sm:p-8 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-white/10">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 block">
                  {featured.duration} • {featured.difficulty}
                </span>
                <h3 className="text-2xl sm:text-3xl font-display font-black uppercase text-white leading-tight">
                  {featured.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 max-w-md">
                  {featured.description}
                </p>
              </div>

              {/* Price & CTA */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
                <div className="text-left sm:text-right">
                  <span className="text-xl sm:text-2xl font-black text-white font-mono block">
                    {featured.priceDisplay}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold block">Starting price / person</span>
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setSelectedAdventure(featured)} className="px-4 py-2.5 rounded-xl border border-white/15 text-white text-xs font-semibold hover:border-cyan-400/50 hover:text-cyan-300 transition-colors inline-flex items-center gap-1.5">
                    View <ArrowRight size={14} />
                  </button>
                  <AddToTripButton item={toBookable(featured)} variant="primary" className="w-full sm:w-auto" />
                </div>
              </div>
            </div>
          </div>

          {/* 2 MEDIUM ADVENTURES STACKED (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {[medium1, medium2].map((adv) => (
              <div
                key={adv.id}
                className="rounded-3xl overflow-hidden bg-slate-900 border border-white/15 hover:border-cyan-400/40 shadow-xl transition-all duration-300 flex flex-col sm:flex-row items-stretch group flex-1"
              >
                {/* Photo */}
                <button type="button" onClick={() => setSelectedAdventure(adv)} aria-label={`View ${adv.name}`} className="sm:w-2/5 relative min-h-[160px] overflow-hidden text-left">
                  <img
                    src={adv.image}
                    alt={adv.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3">
                    <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] font-bold text-amber-300 border border-white/10">
                      ⭐ {adv.rating}
                    </span>
                  </span>
                </button>

                {/* Info */}
                <div className="sm:w-3/5 p-5 flex flex-col justify-between bg-slate-950">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                      {adv.duration}
                    </span>
                    <h4 className="text-base sm:text-lg font-semibold text-white leading-snug line-clamp-2 mb-1">
                      {adv.name}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10 mt-2">
                    <div>
                      <span className="text-sm font-black text-white font-mono block">
                        {adv.priceDisplay}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">Starting price / person</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setSelectedAdventure(adv)} className="px-3 py-2 rounded-lg border border-white/15 text-white text-[11px] font-semibold hover:border-cyan-400/50 hover:text-cyan-300 transition-colors">View</button>
                      <AddToTripButton item={toBookable(adv)} variant="primary" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── 3 SMALL ADVENTURES (Underneath Shelf) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {smallItems.map((adv) => (
            <div
              key={adv.id}
              className="rounded-2xl overflow-hidden bg-slate-900/90 border border-white/10 hover:border-cyan-400/30 p-4 transition-all duration-300 flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <button type="button" onClick={() => setSelectedAdventure(adv)} aria-label={`View ${adv.name}`} className="shrink-0 rounded-xl">
                  <img src={adv.image} alt="" className="w-16 h-16 rounded-xl object-cover group-hover:scale-105 transition-transform" />
                </button>
                <div className="overflow-hidden">
                  <span className="text-[10px] uppercase font-bold text-cyan-400 block">
                    {adv.duration}
                  </span>
                  <button type="button" onClick={() => setSelectedAdventure(adv)} className="block max-w-full truncate text-left text-xs sm:text-sm font-semibold text-white hover:text-cyan-300 transition-colors">{adv.name}</button>
                  <span className="text-xs font-mono font-bold text-slate-300 block">
                    {adv.priceDisplay}
                  </span>
                  <span className="text-[10px] text-slate-500">Starting price / person</span>
                </div>
              </div>

              <div className="shrink-0 flex flex-col items-end gap-2">
                <button type="button" onClick={() => setSelectedAdventure(adv)} className="text-[11px] font-semibold text-cyan-300 hover:text-white transition-colors">View details</button>
                <AddToTripButton item={toBookable(adv)} variant="primary" />
              </div>
            </div>
          ))}
        </div>
        {selectedAdventure && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedAdventure(null); }}>
            <div role="dialog" aria-modal="true" aria-labelledby="adventure-detail-title" className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl">
              <button type="button" onClick={() => setSelectedAdventure(null)} aria-label="Close activity details" className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-white/15"><X size={18} /></button>
              <div className="relative h-56 sm:h-72">
                <img src={selectedAdventure.image} alt={selectedAdventure.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <span className="flex items-center gap-1 text-sm text-slate-200"><MapPin size={14} className="text-cyan-300" />{selectedAdventure.location}</span>
                  <h3 id="adventure-detail-title" className="mt-1 text-2xl font-semibold text-white">{selectedAdventure.name}</h3>
                </div>
              </div>
              <div className="space-y-5 p-6">
                <p className="text-sm text-slate-300">{selectedAdventure.description}</p>
                <div className="flex flex-wrap gap-2">{selectedAdventure.highlights.map((highlight) => <span key={highlight} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">{highlight}</span>)}</div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <div><span className="block text-lg font-semibold text-white">{selectedAdventure.priceDisplay}</span><span className="text-xs text-slate-400">Starting price / person</span></div>
                  <AddToTripButton item={toBookable(selectedAdventure)} variant="primary" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
