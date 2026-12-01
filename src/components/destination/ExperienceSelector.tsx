'use client';

import React, { useRef, useState } from 'react';
import { ArrowRight, Compass, Sparkles, Flame, Hotel, MapPin, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

interface ExperienceSelectorProps {
  destinationName: string;
  onNavigateSection?: (sectionId: string) => void;
}

type TabType = 'adventure' | 'stay' | 'explore' | 'experience';

interface TrackItem {
  id: string;
  title: string;
  tag: string;
  image: string;
  targetSection: string;
}

const TRACKS: Record<TabType, { label: string; icon: string; items: TrackItem[] }> = {
  adventure: {
    label: 'Adventure',
    icon: '🧗',
    items: [
      {
        id: 'adv-1',
        title: 'Whitewater River Rafting',
        tag: 'Grade III–IV Rapids',
        image: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=800&q=75',
        targetSection: 'adventures',
      },
      {
        id: 'adv-2',
        title: 'Fixed Platform Bungee Jumping',
        tag: '83 Meters Freefall',
        image: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=800&q=75',
        targetSection: 'adventures',
      },
      {
        id: 'adv-3',
        title: 'High Altitude Pass Trekking',
        tag: 'Himalayan Ridge Trails',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=75',
        targetSection: 'adventures',
      },
      {
        id: 'adv-4',
        title: 'Wild Riverside Cliff Camping',
        tag: 'Beach Bonfires & Stars',
        image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=75',
        targetSection: 'adventures',
      },
    ],
  },
  stay: {
    label: 'Stay',
    icon: '🏡',
    items: [
      {
        id: 'stay-1',
        title: 'Riverside Boutique Resort',
        tag: 'Balconies Over Rapids',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=75',
        targetSection: 'stays',
      },
      {
        id: 'stay-2',
        title: 'Geodesic Star Glamping Domes',
        tag: 'Panoramic Milky Way',
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=800&q=75',
        targetSection: 'stays',
      },
      {
        id: 'stay-3',
        title: 'Alpine Cedar Forest Chalet',
        tag: 'Heated Fireplaces & Pines',
        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=75',
        targetSection: 'stays',
      },
      {
        id: 'stay-4',
        title: 'Backpacker Social Hostel',
        tag: 'Rooftop Cafes & Jamming',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=75',
        targetSection: 'stays',
      },
    ],
  },
  explore: {
    label: 'Explore',
    icon: '📍',
    items: [
      {
        id: 'exp-1',
        title: 'Secret Jungle Waterfalls',
        tag: 'Hidden Limestone Basins',
        image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=800&q=75',
        targetSection: 'places',
      },
      {
        id: 'exp-2',
        title: 'Iconic Suspension Bridges',
        tag: 'Sunset Walkways & Bells',
        image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=75',
        targetSection: 'places',
      },
      {
        id: 'exp-3',
        title: 'Ancient Himalayan Pagodas',
        tag: 'Century-Old Deodar Woods',
        image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=75',
        targetSection: 'places',
      },
      {
        id: 'exp-4',
        title: 'Graffiti Ashram in the Woods',
        tag: 'Beatles Historic Ruins',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=75',
        targetSection: 'places',
      },
    ],
  },
  experience: {
    label: 'Experience',
    icon: '✨',
    items: [
      {
        id: 'exp-act-1',
        title: 'Sunrise Riverfront Yoga',
        tag: 'Sacred Pranyama & Flow',
        image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=800&q=75',
        targetSection: 'experiences',
      },
      {
        id: 'exp-act-2',
        title: 'Maha Ganga Aarti at Sunset',
        tag: 'Brass Lamps & Conch Shells',
        image: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=800&q=75',
        targetSection: 'experiences',
      },
      {
        id: 'exp-act-3',
        title: 'Organic Bohemian Cafe Trail',
        tag: 'Hand-Brewed Mountain Coffee',
        image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=75',
        targetSection: 'experiences',
      },
      {
        id: 'exp-act-4',
        title: 'Stargazing & Sound Bowls',
        tag: 'Tibetan Sing & Resonate',
        image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=75',
        targetSection: 'experiences',
      },
    ],
  },
};

export default function ExperienceSelector({ destinationName, onNavigateSection }: ExperienceSelectorProps) {
  const [activeTab, setActiveTab] = useState<TabType>('adventure');
  const railRef = useRef<HTMLDivElement>(null);
  const scrollRail = (direction: 'left' | 'right') => railRef.current?.scrollBy({ left: direction === 'left' ? -340 : 340, behavior: 'smooth' });

  const handleNavigate = (sectionId: string) => {
    if (onNavigateSection) {
      onNavigateSection(sectionId);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeData = TRACKS[activeTab];

  return (
    <section className="scroll-mt-24 py-14 sm:py-18 bg-[#02050E] text-white relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        {/* Section Header */}
        <div className="mb-8 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Sparkles size={13} className="text-cyan-400" />
            <span>Explore by interest</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white">
            Choose how you would like to explore
          </h2>
        </div>

        {/* ── INTERACTIVE TAB SELECTOR BAR ── */}
        <div className="flex items-center justify-start gap-2 sm:gap-3 flex-wrap mb-8">
          {(Object.keys(TRACKS) as TabType[]).map((tabKey) => {
            const track = TRACKS[tabKey];
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => { setActiveTab(tabKey); railRef.current?.scrollTo({ left: 0, behavior: 'smooth' }); }}
                className={`px-5 sm:px-7 py-3 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-[0_0_25px_rgba(6,182,212,0.4)] scale-105 border border-cyan-300'
                    : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <span>{track.icon}</span>
                <span>{track.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── DYNAMIC 4-CARD SHOWCASE BASED ON ACTIVE TAB ── */}
        <div className="mb-4 flex justify-end gap-2">
          <button type="button" onClick={() => scrollRail('left')} aria-label="Previous experiences" className="w-9 h-9 rounded-full border border-white/15 text-white hover:border-cyan-400/50 hover:text-cyan-300 transition-colors flex items-center justify-center"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => scrollRail('right')} aria-label="Next experiences" className="w-9 h-9 rounded-full border border-white/15 text-white hover:border-cyan-400/50 hover:text-cyan-300 transition-colors flex items-center justify-center"><ChevronRight size={18} /></button>
        </div>
        <div ref={railRef} className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {activeData.items.map((item) => (
            <div
              key={item.id}
              onClick={() => handleNavigate(item.targetSection)}
              className="group relative h-[320px] sm:h-[360px] w-[78vw] sm:w-[270px] lg:w-[290px] shrink-0 snap-start rounded-2xl overflow-hidden cursor-pointer border border-white/15 hover:border-cyan-400/60 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-end p-5 select-none bg-slate-900"
            >
              {/* Background Photo */}
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />

              {/* Bottom Card Content */}
              <div className="relative z-10 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 inline-block">
                  {item.tag}
                </span>

                <h3 className="text-xl sm:text-2xl font-semibold text-white leading-tight group-hover:text-cyan-200 transition-colors">
                  {item.title}
                </h3>

                <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-cyan-300 group-hover:translate-x-1 transition-transform duration-200">
                  <span>Explore {activeData.label}</span>
                  <ArrowRight size={14} strokeWidth={2.5} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
