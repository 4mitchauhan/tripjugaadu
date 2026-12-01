'use client';

import React from 'react';
import { Eye, MapPin, Sparkles, Lock, ArrowUpRight, Compass } from 'lucide-react';
import { HiddenGemItem } from '@/lib/destinationProfiles';

interface HiddenGemsProps {
  cityName: string;
  gems?: HiddenGemItem[];
}

const DEFAULT_GEMS: HiddenGemItem[] = [
  {
    id: 'gem-1',
    name: 'Goa Beach on the Ganges',
    category: 'Secret Beach',
    tag: 'Secret Cliff Bay',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    distance: '4.5 km from Laxman Jhula',
    description: 'A secluded powdery white sand beach nestled behind rocky cliff faces. Calm turquoise waters and zero commercial vendors.',
    tip: 'Take the narrow dirt trail behind the old ashram. Best visited at sunset with a notebook.',
  },
  {
    id: 'gem-2',
    name: 'Vashishta Guha Silence Cave',
    category: 'Ancient Sanctuary',
    tag: '3,000-Year Cave',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    distance: '21 km uphill on Badrinath Rd',
    description: 'A subterranean cave filled with burning dhoop and absolute deafening silence where ancient sages meditated.',
    tip: 'Remove shoes at the banyan tree. The private rocky riverbank below is pure paradise.',
  },
  {
    id: 'gem-3',
    name: 'Patna Waterfall Limestone Caverns',
    category: 'Hidden Trail',
    tag: 'Limestone Trail',
    image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
    distance: '5 km past Garud Chatti',
    description: 'A hidden cascade pouring over porous limestone formations with shallow secret rock pools deep within Rajaji forest.',
    tip: 'Wear sturdy grip sandals. Trek takes 20 mins through dense forest canopy.',
  },
];

export default function HiddenGems({ cityName, gems = DEFAULT_GEMS }: HiddenGemsProps) {
  const gemList = gems && gems.length > 0 ? gems : DEFAULT_GEMS;

  return (
    <section id="gems" className="scroll-mt-24 py-16 sm:py-24 bg-[#010409] text-white relative overflow-hidden border-t border-b border-white/5">
      {/* Background Mysterious Radial Glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[600px] h-[400px] bg-purple-950/20 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[600px] h-[400px] bg-cyan-950/15 rounded-full blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
        {/* Header with Secretive Tag */}
        <div className="max-w-2xl mb-12 sm:mb-16 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Lock size={12} className="text-purple-400" />
            <span>Local discoveries</span>
          </div>
          <h2 className="font-display font-black text-4xl sm:text-6xl uppercase tracking-tight text-white mb-2">
            Discover more of {cityName}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Explore quieter places and local favourites around {cityName}.
          </p>
        </div>

        {/* ── OVERLAPPING SPATIAL COMPOSITION ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
          {gemList.map((gem, index) => {
            // Apply slight vertical offset to create spatial overlap and non-uniform alignment
            const offsetClass =
              index === 0
                ? 'md:translate-y-0'
                : index === 1
                ? 'md:translate-y-8'
                : 'md:-translate-y-4';

            return (
              <div
                key={gem.id}
                className={`group relative rounded-3xl overflow-hidden bg-slate-900/95 border border-white/10 hover:border-purple-400/60 shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(168,85,247,0.2)] flex flex-col justify-between ${offsetClass}`}
              >
                {/* Photo Canvas */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden">
                  <img
                    src={gem.image}
                    alt={gem.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-purple-300 text-[10px] font-bold tracking-wider uppercase">
                      🔒 {gem.tag}
                    </span>
                  </div>

                  <div className="absolute top-4 right-4 z-10">
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-slate-200 text-[11px] font-semibold border border-white/15">
                      <MapPin size={11} className="text-purple-400" />
                      {gem.distance}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-slate-950">
                  <div>
                    <h3 className="font-display font-black text-2xl uppercase tracking-tight text-white group-hover:text-purple-300 transition-colors mb-2">
                      {gem.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                      {gem.description}
                    </p>
                  </div>

                  {/* Local Pro Tip */}
                  <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-xs text-purple-200/90 leading-relaxed">
                    <div className="font-bold text-purple-300 uppercase tracking-wider text-[10px] mb-1 flex items-center gap-1">
                      <Eye size={12} /> Local Secret Tip
                    </div>
                    {gem.tip}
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
