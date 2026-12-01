'use client';

import React from 'react';
import { ArrowRight, Compass, Mountain, Hotel, Sparkles } from 'lucide-react';

interface DiscoverySectionProps {
  destinationName: string;
  onNavigateSection?: (sectionId: string) => void;
}

export default function DiscoverySection({ destinationName, onNavigateSection }: DiscoverySectionProps) {
  const handleNavigate = (id: string) => {
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const cards = [
    {
      id: 'adventures',
      category: 'Adventure',
      icon: '🧗',
      title: 'High Adrenaline',
      tagline: 'Rafting, bungee jumping, trekking and more.',
      image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=75',
      badge: '18+ Activities',
    },
    {
      id: 'stays',
      category: 'Stay',
      icon: '🏡',
      title: 'Handpicked Stays',
      tagline: 'Hotels, hostels, resorts and riverside stays.',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=75',
      badge: '42+ Lodges',
    },
    {
      id: 'must-visit',
      category: 'Explore',
      icon: '📍',
      title: 'Must-Visit Sights',
      tagline: 'Waterfalls, temples, viewpoints and historic bridges.',
      image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=75',
      badge: '27+ Places',
    },
    {
      id: 'experiences',
      category: 'Experience',
      icon: '🧘',
      title: 'Local Culture',
      tagline: 'Yoga, riverside camping, aarti and hidden cafes.',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=75',
      badge: 'Signature Vibe',
    },
  ];

  return (
    <section className="py-14 bg-[#010611] text-[#F8FAFC]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-extrabold block mb-1">
            Tailor Your Expedition
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-['Bebas_Neue'] uppercase text-white leading-tight">
            What Brings You to {destinationName}?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Choose your focus to jump straight into curated offerings, or scroll through the full visual journey.
          </p>
        </div>

        {/* 4 Large Interactive Discovery Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={() => handleNavigate(card.id)}
              className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden cursor-pointer border border-white/10 hover:border-cyan-400/60 shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(6,182,212,0.25)] flex flex-col justify-between p-6 select-none"
            >
              {/* Background Image with Zoom on Hover */}
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/30 group-hover:from-black/95 group-hover:via-black/60 transition-colors duration-500" />

              {/* Top Badge */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-2xl p-2 rounded-2xl bg-black/50 backdrop-blur-md border border-white/10">
                  {card.icon}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  {card.badge}
                </span>
              </div>

              {/* Bottom Content with Reveal on Hover */}
              <div className="relative z-10 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 block">
                  {card.category}
                </span>
                <h3 className="text-2xl font-['Bebas_Neue'] uppercase text-white tracking-wide group-hover:text-cyan-200 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed opacity-85 group-hover:opacity-100 transition-opacity">
                  {card.tagline}
                </p>

                <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-cyan-300 group-hover:translate-x-1 transition-transform">
                  <span>Explore {card.category}</span>
                  <ArrowRight size={13} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
