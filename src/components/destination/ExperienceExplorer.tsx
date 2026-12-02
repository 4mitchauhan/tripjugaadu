'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Star, Clock, MapPin, ArrowRight } from 'lucide-react';
import { LocalExperienceItem } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem, resolveDestinationMeta } from '@/lib/tripCartTypes';

interface ExperienceExplorerProps {
  cityName: string;
  experiences?: LocalExperienceItem[];
}

interface EnrichedExp {
  id: string;
  categoryKey: 'yoga' | 'camping' | 'food' | 'photography' | 'trekking' | 'culture';
  categoryLabel: string;
  icon: string;
  title: string;
  duration: string;
  price: string;
  numericPrice: number;
  rating: number;
  image: string;
  tags: string[];
}

const ALL_EXPERIENCES: EnrichedExp[] = [
  {
    id: 'exp-1',
    categoryKey: 'yoga',
    categoryLabel: 'Yoga & Wellness',
    icon: '🧘',
    title: 'Ganga Sunrise Yoga & Sound Bath',
    duration: '2 Hours',
    price: '₹799',
    numericPrice: 799,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&q=80',
    tags: ['Sunrise Shore', 'Tibetan Bowls', 'Pranayama']
  },
  {
    id: 'exp-2',
    categoryKey: 'camping',
    categoryLabel: 'Riverside Camping',
    icon: '🏕',
    title: 'Camp Ganga Valley Stargazer Domes',
    duration: 'Overnight',
    price: '₹2,200',
    numericPrice: 2200,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=800&q=80',
    tags: ['Acoustic Bonfire', 'Geodesic Domes', 'River Rapids']
  },
  {
    id: 'exp-3',
    categoryKey: 'food',
    categoryLabel: 'Local Food & Cafes',
    icon: '🍛',
    title: 'Garhwali Thali & Treehouse Cafe Tour',
    duration: '3.5 Hours',
    price: '₹999',
    numericPrice: 999,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    tags: ['Little Buddha Cafe', 'Mandua Roti', 'Organic Masala Chai']
  },
  {
    id: 'exp-4',
    categoryKey: 'photography',
    categoryLabel: 'Dawn Photography',
    icon: '📸',
    title: 'Kunjapuri Peak Golden Hour Photo Walk',
    duration: '3 Hours',
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
    price: '₹1,200',
    numericPrice: 1200,
    rating: 4.9,
    tags: ['Chaukhamba Peaks', '360° Dawn Vista', 'Pine Ridge Trails']
  },
  {
    id: 'exp-5',
    categoryKey: 'trekking',
    categoryLabel: 'Mountain Trekking',
    icon: '🥾',
    title: 'Neer Garh Secret Cascade Canyon Trek',
    duration: 'Half Day',
    price: '₹850',
    numericPrice: 850,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
    tags: ['3 Tier Falls', 'Natural Rock Pool', 'Limestone Path']
  },
  {
    id: 'exp-6',
    categoryKey: 'culture',
    categoryLabel: 'Sacred Culture',
    icon: '🪔',
    title: 'Triveni Maha Aarti VIP Lamp Ritual',
    duration: '2 Hours',
    price: '₹599',
    numericPrice: 599,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
    tags: ['Front Row Ghat', 'Conch Chants', 'Brass Diya Swing']
  }
];

const CATEGORY_STRIP = [
  { key: 'all', label: 'All', icon: '✨' },
  { key: 'yoga', label: 'Yoga', icon: '🧘' },
  { key: 'camping', label: 'Camping', icon: '🏕' },
  { key: 'food', label: 'Food', icon: '🍛' },
  { key: 'photography', label: 'Photography', icon: '📸' },
  { key: 'trekking', label: 'Trekking', icon: '🥾' },
  { key: 'culture', label: 'Local Culture', icon: '🪔' },
];

export default function ExperienceExplorer({ cityName }: ExperienceExplorerProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered = ALL_EXPERIENCES.filter(
    exp => activeCategory === 'all' || exp.categoryKey === activeCategory
  );

  return (
    <section id="experiences" className="scroll-mt-28 py-20 bg-[#030712] text-white relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Sparkles size={13} className="text-cyan-400" />
            <span>Interactive Category Explorer</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Local Rituals & Escapes
          </h2>
          <div className="w-16 h-1 bg-cyan-400 rounded-full mx-auto my-3" />
          <p className="text-slate-400 text-sm sm:text-base">
            Click any category to dynamically explore experiences in {cityName}.
          </p>
        </div>

        {/* ── INTERACTIVE CATEGORY STRIP ── */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-12">
          {CATEGORY_STRIP.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 border ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 border-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.4)] scale-105 font-black'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── DYNAMIC EXPERIENCE GRID ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const destMeta = resolveDestinationMeta(cityName);
            const bookable: BookableItem = {
              id: `exp-${item.id}`,
              itemId: item.id,
              itemType: 'EXPERIENCE',
              type: 'experience',
              destinationId: destMeta.destinationId,
              destinationName: destMeta.destinationName,
              city: destMeta.destinationName,
              title: item.title,
              image: item.image,
              price: item.numericPrice,
              priceUnit: 'per person',
              duration: item.duration,
              maxGuests: 6,
              description: item.tags.join(' • ')
            };

            return (
              <div
                key={item.id}
                className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-white/10 hover:border-cyan-400/50 shadow-2xl transition-all duration-300 hover:-translate-y-2 h-[440px] flex flex-col justify-between"
              >
                {/* Background Photo */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/95 pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#030712] via-[#030712]/90 to-transparent pointer-events-none" />
                </div>

                {/* Top HUD */}
                <div className="relative z-10 p-5 flex items-center justify-between gap-2 pointer-events-none">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-black/75 backdrop-blur-md text-cyan-300 border border-cyan-400/30">
                    {item.icon} {item.categoryLabel}
                  </span>

                  <div className="flex items-center gap-2 pointer-events-auto">
                    <span className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-white font-mono font-bold text-xs border border-white/10">
                      {item.price}
                    </span>
                    <AddToTripButton item={bookable} variant="icon-only" />
                  </div>
                </div>

                <div className="flex-1 pointer-events-none" />

                {/* Bottom HUD */}
                <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end pointer-events-none">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-1">
                      <MapPin size={11} /> {cityName}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 text-xs font-bold text-amber-300">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      {item.rating}
                    </span>
                  </div>

                  <h3 className="font-display font-extrabold text-2xl uppercase tracking-tight text-white leading-tight mb-3 line-clamp-2">
                    {item.title}
                  </h3>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {item.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur-md text-slate-200 border border-white/10 font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                      <Clock size={13} className="text-cyan-400" />
                      <span>{item.duration}</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 uppercase tracking-wider group-hover:gap-2 transition-all">
                      EXPLORE <ArrowRight size={13} />
                    </span>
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
