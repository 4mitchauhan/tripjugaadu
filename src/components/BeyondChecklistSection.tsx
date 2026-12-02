'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Star, Clock, MapPin, Sparkles } from 'lucide-react';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem, resolveDestinationMeta } from '@/lib/tripCartTypes';

interface VisualExperienceItem {
  id: string;
  name: string;
  location: string;
  duration: string;
  image: string;
  accent: 'warm' | 'violet' | 'green' | 'blue' | 'default';
  categoryBadge: string;
  price: number;
  rating: number;
  reviewCount: number;
  visualTags: string[];
  pace: 'Relaxed' | 'Moderate' | 'Deep Dive';
}

const VISUAL_EXPERIENCES: VisualExperienceItem[] = [
  {
    id: 'local-food',
    name: 'Varanasi Street Food & Chaat Crawl',
    location: 'Varanasi, UP',
    duration: '3–4 Hours',
    image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=800&q=80',
    accent: 'warm',
    categoryBadge: '🥟 Culinary Walk',
    price: 1999,
    rating: 4.9,
    reviewCount: 184,
    visualTags: ['Authentic Kachori', 'Malaiyo Foam', 'Banarasi Paan'],
    pace: 'Relaxed'
  },
  {
    id: 'culture',
    name: 'Royal Heritage & Crafts Walk',
    location: 'Jaipur, Rajasthan',
    duration: 'Half Day',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    accent: 'violet',
    categoryBadge: '👑 Royal Crafts',
    price: 2499,
    rating: 4.9,
    reviewCount: 128,
    visualTags: ['Private Haveli', 'Block Printing', 'Folk Sitar'],
    pace: 'Moderate'
  },
  {
    id: 'nature',
    name: 'Munnar Tea Plantation Trek & Tasting',
    location: 'Munnar, Kerala',
    duration: 'Full Day',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80',
    accent: 'green',
    categoryBadge: '🌱 Tea & Hills',
    price: 2199,
    rating: 4.8,
    reviewCount: 210,
    visualTags: ['Emerald Ridges', 'Single-Estate Tea', 'Spice Orchards'],
    pace: 'Moderate'
  },
  {
    id: 'wellness',
    name: 'Riverside Yoga & Sound Healing',
    location: 'Rishikesh, Uttarakhand',
    duration: '3–7 Days',
    image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=800&q=80',
    accent: 'violet',
    categoryBadge: '🧘 Ganga Wellness',
    price: 3499,
    rating: 4.9,
    reviewCount: 340,
    visualTags: ['Dawn Meditation', 'Tibetan Bowls', 'Pranayama'],
    pace: 'Deep Dive'
  },
  {
    id: 'photography',
    name: 'High-Altitude Astrophotography',
    location: 'Pangong, Ladakh',
    duration: '4–5 Days',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80',
    accent: 'default',
    categoryBadge: '🌌 Dark Sky',
    price: 8999,
    rating: 5.0,
    reviewCount: 95,
    visualTags: ['Milky Way Core', 'Zero Light Pollution', 'Monastery Dawn'],
    pace: 'Deep Dive'
  },
  {
    id: 'local-guides',
    name: 'Tribal Village & Folk Lore Exploration',
    location: 'Nilgiris / Bastar',
    duration: '2 Days',
    image: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=800&q=80',
    accent: 'warm',
    categoryBadge: '🌾 Living Roots',
    price: 1799,
    rating: 4.8,
    reviewCount: 112,
    visualTags: ['Indigenous Art', 'Oral Folklore', 'Harvest Feasts'],
    pace: 'Relaxed'
  }
];

export default function BeyondChecklistSection() {
  const [filter, setFilter] = useState<string>('all');

  const filteredItems = VISUAL_EXPERIENCES.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'food') return item.id === 'local-food';
    if (filter === 'culture') return item.id === 'culture' || item.id === 'local-guides';
    if (filter === 'nature') return item.id === 'nature' || item.id === 'photography';
    if (filter === 'wellness') return item.id === 'wellness';
    return true;
  });

  const getBadgeStyle = (accent: string) => {
    switch (accent) {
      case 'warm':
        return 'bg-amber-950/80 border-amber-500/40 text-amber-300 shadow-amber-950/50';
      case 'violet':
        return 'bg-purple-950/80 border-purple-500/40 text-purple-300 shadow-purple-950/50';
      case 'green':
        return 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300 shadow-emerald-950/50';
      case 'default':
      default:
        return 'bg-sky-950/80 border-sky-500/40 text-sky-300 shadow-sky-950/50';
    }
  };

  return (
    <section 
      id="experiences" 
      className="section scroll-mt-20 md:scroll-mt-24 relative py-16 md:py-24 bg-[#050A14] overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-sky-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="reveal reveal--visible mb-8 md:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/25 text-sky-300 text-xs font-bold tracking-wider uppercase mb-3">
              <Sparkles size={13} className="text-sky-400" />
              <span>Visual Discovery Grid</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tight text-white uppercase leading-none">
              GO BEYOND THE CHECKLIST
            </h2>
            <div className="w-16 h-1 bg-[#38BDF8] rounded-full my-3" />
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
              Curated micro-moments across food, culture, wilderness, and rituals — arranged for instant discovery.
            </p>
          </div>

          {/* Visual Filter Chips */}
          <div className="flex items-center gap-2 flex-wrap self-start lg:self-end">
            {[
              { id: 'all', label: 'All Experiences' },
              { id: 'food', label: '🥟 Food' },
              { id: 'culture', label: '👑 Culture' },
              { id: 'nature', label: '🌲 Nature' },
              { id: 'wellness', label: '🧘 Wellness' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all duration-200 border ${
                  filter === tab.id
                    ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/25 scale-105'
                    : 'bg-slate-900/80 text-slate-400 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 6-Card High-Impact Visual Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredItems.map((item) => {
            const destMeta = resolveDestinationMeta(item.location);
            const expBookable: BookableItem = {
              id: `exp-${item.id}`,
              itemId: item.id,
              itemType: 'EXPERIENCE',
              type: 'experience',
              destinationId: destMeta.destinationId,
              destinationName: destMeta.destinationName,
              city: destMeta.destinationName,
              title: item.name,
              image: item.image,
              price: item.price,
              priceUnit: 'per person',
              duration: item.duration,
              maxGuests: 8,
              description: item.visualTags.join(' • ')
            };

            const badgeStyle = getBadgeStyle(item.accent);

            return (
              <div
                key={item.id}
                className="group relative rounded-3xl overflow-hidden bg-[#0A101D] border border-white/10 hover:border-sky-500/50 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(56,189,248,0.15)] flex flex-col min-h-[380px] sm:min-h-[430px] lg:min-h-[460px]"
              >
                {/* Clickable Overlay Link */}
                <Link
                  href={`/experience/${item.id}`}
                  className="absolute inset-0 z-0"
                  aria-label={`Explore ${item.name}`}
                />

                {/* Full-Bleed Photographic Canvas */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  {/* Cinematic Multi-Layered Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/90 pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#040812] via-[#040812]/90 to-transparent pointer-events-none" />
                </div>

                {/* TOP VISUAL HUD */}
                <div className="relative z-10 p-5 flex items-center justify-between gap-2 pointer-events-none">
                  {/* Category Pill with Emoji */}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase border shadow-md backdrop-blur-md ${badgeStyle}`}>
                    {item.categoryBadge}
                  </span>

                  {/* Top-Right Price & Quick Add */}
                  <div className="flex items-center gap-2 pointer-events-auto">
                    <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white font-mono font-bold text-xs tracking-wide">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    <div title="Add to Trip Cart">
                      <AddToTripButton item={expBookable} variant="icon-only" />
                    </div>
                  </div>
                </div>

                {/* SPACER */}
                <div className="flex-1 pointer-events-none" />

                {/* BOTTOM VISUAL CONTENT HUD */}
                <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end pointer-events-none">
                  {/* City & Rating Bar */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 text-[#38BDF8] text-xs font-bold tracking-widest uppercase">
                      <MapPin size={12} className="shrink-0" />
                      <span>{item.location}</span>
                    </div>

                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm border border-white/10 text-xs font-bold text-white">
                      <Star size={11} className="text-amber-400 fill-amber-400" />
                      <span>{item.rating}</span>
                      <span className="text-slate-400 text-[10px]">({item.reviewCount})</span>
                    </div>
                  </div>

                  {/* Poster Bold Title */}
                  <h3 className="font-display font-extrabold text-2xl sm:text-[26px] tracking-tight text-white uppercase leading-[1.1] drop-shadow-md line-clamp-2 mb-3">
                    {item.name}
                  </h3>

                  {/* Visual Tags Strip (Replacing narrative text) */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    {item.visualTags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md border border-white/10 text-slate-200 text-[11px] font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Bottom Stats & Action Bar */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                      <Clock size={13} className="text-sky-400" />
                      <span>{item.duration}</span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[#38BDF8] group-hover:text-sky-300 text-xs font-bold tracking-wider uppercase transition-all duration-200 group-hover:gap-2.5">
                      EXPLORE <ArrowRight size={13} strokeWidth={2.5} />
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
