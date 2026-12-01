'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Star, Clock, MapPin, Sparkles } from 'lucide-react';
import { LocalExperienceItem } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem } from '@/lib/tripCartTypes';

interface LocalExperiencesSectionProps {
  cityName: string;
  experiences?: LocalExperienceItem[];
}

interface EnrichedExperience {
  id: string;
  title: string;
  category: string;
  categoryEmoji: string;
  duration: string;
  image: string;
  price: string;
  numericPrice: number;
  rating: number;
  reviewCount: number;
  visualChips: string[];
  accent: 'warm' | 'violet' | 'green' | 'blue';
}

const DEFAULT_EXPERIENCES: EnrichedExperience[] = [
  {
    id: 'exp-rsh-1',
    title: 'Sunrise Ganga Meditation & Sound Healing',
    category: 'Spiritual Wellness',
    categoryEmoji: '🧘 Wellness',
    duration: '2 Hours',
    image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&q=80',
    price: '₹799',
    numericPrice: 799,
    rating: 4.9,
    reviewCount: 240,
    visualChips: ['Ganga Shore', 'Tibetan Bowls', 'Pranayama'],
    accent: 'violet'
  },
  {
    id: 'exp-rsh-2',
    title: 'Vashishta Cave Ancient Silence Walk',
    category: 'Vedic Immersion',
    categoryEmoji: '🪨 Ancient Cave',
    duration: '3 Hours',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    price: '₹999',
    numericPrice: 999,
    rating: 4.8,
    reviewCount: 165,
    visualChips: ['3,000-Yr Cave', 'Subterranean Stillness', 'Private Beach'],
    accent: 'blue'
  },
  {
    id: 'exp-rsh-3',
    title: 'Ganga Maha Aarti VIP Lamp Ritual',
    category: 'Sacred Ritual',
    categoryEmoji: '🔥 Sacred Fire',
    duration: '2 Hours',
    image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
    price: '₹599',
    numericPrice: 599,
    rating: 4.9,
    reviewCount: 420,
    visualChips: ['Front Row Ghat', 'Conch Chants', 'Brass Diya Swing'],
    accent: 'warm'
  },
  {
    id: 'exp-rsh-4',
    title: 'Himalayan Herbal Tea & Garhwali Cooking',
    category: 'Culinary Heritage',
    categoryEmoji: '🥘 Food Harvest',
    duration: '3.5 Hours',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    price: '₹1,499',
    numericPrice: 1499,
    rating: 4.7,
    reviewCount: 98,
    visualChips: ['Organic Terrace Farm', 'Mandua Roti', 'Wild Herbs'],
    accent: 'green'
  }
];

export default function LocalExperiencesSection({ cityName, experiences }: LocalExperiencesSectionProps) {
  const getPillStyle = (accent: string) => {
    switch (accent) {
      case 'warm':
        return 'bg-amber-950/80 border-amber-500/40 text-amber-300';
      case 'violet':
        return 'bg-purple-950/80 border-purple-500/40 text-purple-300';
      case 'green':
        return 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300';
      case 'blue':
      default:
        return 'bg-sky-950/80 border-sky-500/40 text-sky-300';
    }
  };

  return (
    <section id="experiences" className="py-20 bg-[#060B14] relative border-b border-white/5 scroll-mt-24 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-950/70 border border-sky-500/30 text-sky-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Sparkles size={13} className="text-sky-400" />
            <span>Local Culture & Rituals</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Go Beyond The Checklist
          </h2>
          <div className="w-16 h-1 bg-[#38BDF8] rounded-full my-3" />
          <p className="text-slate-400 text-base leading-relaxed">
            Visual highlights of sacred fire ceremonies, singing bowl therapies, and indigenous traditions in {cityName}.
          </p>
        </div>

        {/* 4-Column Visual Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DEFAULT_EXPERIENCES.map((item) => {
            const bookable: BookableItem = {
              id: `dest-exp-${item.id}`,
              type: 'activity',
              city: cityName,
              title: item.title,
              image: item.image,
              price: item.numericPrice,
              priceUnit: 'per person',
              duration: item.duration,
              maxGuests: 8,
              description: item.visualChips.join(' • ')
            };

            const pillStyle = getPillStyle(item.accent);

            return (
              <div
                key={item.id}
                className="group relative rounded-3xl overflow-hidden bg-[#0A101D] border border-white/10 hover:border-sky-500/50 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(56,189,248,0.15)] flex flex-col h-[460px]"
              >
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/90 pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#040812] via-[#040812]/90 to-transparent pointer-events-none" />
                </div>

                {/* Top Visual HUD */}
                <div className="relative z-10 p-5 flex items-center justify-between gap-2 pointer-events-none">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border backdrop-blur-md ${pillStyle}`}>
                    {item.categoryEmoji}
                  </span>

                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    <span className="px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-white font-mono font-bold text-xs">
                      {item.price}
                    </span>
                    <AddToTripButton item={bookable} variant="icon-only" />
                  </div>
                </div>

                <div className="flex-1 pointer-events-none" />

                {/* Bottom Content HUD */}
                <div className="relative z-10 p-5 flex flex-col justify-end pointer-events-none">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1 text-[#38BDF8] text-xs font-bold tracking-widest uppercase">
                      <MapPin size={11} />
                      <span>{cityName}</span>
                    </div>

                    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[11px] font-bold text-white">
                      <Star size={10} className="text-amber-400 fill-amber-400" />
                      <span>{item.rating}</span>
                    </div>
                  </div>

                  <h3 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-white uppercase leading-[1.12] line-clamp-2 drop-shadow-md mb-3">
                    {item.title}
                  </h3>

                  {/* Visual Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    {item.visualChips.map((chip, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-md border border-white/10 text-slate-200 text-[10px] font-medium"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>

                  {/* Action Bar */}
                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-1 text-xs text-slate-300">
                      <Clock size={12} className="text-sky-400" />
                      <span>{item.duration}</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[#38BDF8] group-hover:text-sky-300 text-xs font-bold tracking-wider uppercase transition-all duration-200 group-hover:gap-2 cursor-pointer">
                      EXPLORE <ArrowRight size={12} strokeWidth={2.5} />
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
