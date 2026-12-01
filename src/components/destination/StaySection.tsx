'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Star, MapPin, Check, ArrowRight, ShieldCheck, Waves, Wifi, Utensils, Sparkles } from 'lucide-react';
import { CityStay } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem } from '@/lib/tripCartTypes';

interface StaySectionProps {
  destinationName: string;
  stays: CityStay[];
}

const CATEGORIES = [
  { id: 'all', label: 'All Stays' },
  { id: 'resort', label: '🌲 Resorts' },
  { id: 'camp', label: '🏕 Camps' },
  { id: 'hotel', label: '🏨 Hotels' },
  { id: 'homestay', label: '🏡 Homestays' },
  { id: 'hostel', label: '🎒 Hostels' },
];

export default function StaySection({ destinationName, stays }: StaySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredStays = useMemo(() => {
    if (selectedCategory === 'all') return stays;
    return stays.filter((stay) => {
      const cat = stay.category?.toLowerCase() || '';
      const name = stay.name.toLowerCase();
      const vibe = stay.vibeTag.toLowerCase();
      if (selectedCategory === 'resort') return cat === 'resort' || name.includes('retreat') || name.includes('resort') || vibe.includes('luxury');
      if (selectedCategory === 'camp') return cat === 'camp' || name.includes('camp') || name.includes('dome') || vibe.includes('bonfire');
      if (selectedCategory === 'hotel') return cat === 'hotel' || name.includes('hotel') || name.includes('suites') || name.includes('palace');
      if (selectedCategory === 'homestay') return cat === 'homestay' || name.includes('homestay') || name.includes('chalet') || name.includes('cottage');
      if (selectedCategory === 'hostel') return cat === 'hostel' || name.includes('hostel') || name.includes('zostel') || name.includes('backpack');
      return true;
    });
  }, [selectedCategory, stays]);

  return (
    <section id="stays" className="scroll-mt-24 py-16 bg-[#010611] text-[#F8FAFC]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-extrabold block mb-1">
            Curated Lodging & Escapes
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-['Bebas_Neue'] uppercase text-white leading-tight">
            Stay Your Way
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            From riverside camps to comfortable mountain stays. Handpicked for vibe, location, and verified hospitality.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] font-bold scale-105'
                  : 'bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Stays Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStays.map((stay) => {
            const bookableItem: BookableItem = {
              id: `stay-${stay.id}`,
              type: 'stay',
              city: destinationName,
              title: stay.name,
              image: stay.image,
              price: stay.pricePerNight,
              priceUnit: 'per night',
              duration: 'Min 1 Night',
              maxGuests: 6,
              description: stay.description
            };

            const availabilityText = stay.availability || 'Available this weekend';

            return (
              <div
                key={stay.id}
                className="group bg-[#07132B]/80 border border-white/10 hover:border-cyan-400/50 rounded-3xl overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(6,182,212,0.2)] flex flex-col justify-between"
              >
                {/* Stay Image with Overlay */}
                <div className="relative h-56 w-full overflow-hidden">
                  <img
                    src={stay.image}
                    alt={stay.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07132B] via-transparent to-black/30" />

                  {/* Top Meta Badges */}
                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 backdrop-blur-md">
                      {stay.vibeTag}
                    </span>
                    <AddToTripButton item={bookableItem} variant="icon-only" />
                  </div>

                  {/* Rating & Availability */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white">
                    <span className="flex items-center gap-1 font-bold text-amber-300 bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-md">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      <span>{stay.rating.toFixed(1)}</span>
                      <span className="text-white/50 font-normal">({stay.reviewsCount})</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/30 backdrop-blur-md font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {availabilityText}
                    </span>
                  </div>
                </div>

                {/* Stay Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                      <MapPin size={11} /> {stay.location}
                    </span>
                    <h3 className="text-lg font-bold text-white leading-snug mt-1 group-hover:text-cyan-200 transition-colors">
                      {stay.name}
                    </h3>
                  </div>

                  {/* Amenity Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {stay.amenities.slice(0, 3).map((a, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded-lg bg-white/5 text-white/75 border border-white/5"
                      >
                        {a}
                      </span>
                    ))}
                  </div>

                  {/* Price & CTA Action */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-white/50 uppercase block">Starting from</span>
                      <span className="text-base font-black font-mono text-cyan-300">
                        {stay.priceDisplay} <span className="text-[10px] font-normal text-white/60">/ night</span>
                      </span>
                    </div>

                    <Link
                      href={`/stay/${stay.id}`}
                      className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-md shadow-cyan-500/20 active:scale-95 transition-all"
                    >
                      <span>View Stay</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All CTA */}
        <div className="text-center mt-10">
          <Link
            href="/stays"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-xs uppercase tracking-wider border border-white/15 transition-all"
          >
            <span>View All Stays in {destinationName}</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
