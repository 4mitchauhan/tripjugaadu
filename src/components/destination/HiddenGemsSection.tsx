'use client';

import React from 'react';
import { Compass, Sparkles, MapPin, Eye, ArrowUpRight } from 'lucide-react';
import { HiddenGemItem } from '@/lib/destinationProfiles';

interface HiddenGemsSectionProps {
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
    description: 'A secluded powdery white sand beach nestled behind rocky cliff faces. Turquoise calm waters and no commercial vendors.',
    tip: 'Take the narrow dirt trail behind the old ashram. Best visited at sunset with a notebook.'
  },
  {
    id: 'gem-2',
    name: 'Vashishta Guha Silence Cave',
    category: 'Ancient Sanctuary',
    tag: '3,000-Year Cave',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    distance: '21 km uphill on Badrinath Rd',
    description: 'A dark subterranean cave filled with the fragrant scent of dhoop and absolute deafening silence where ancient sages meditated.',
    tip: 'Remove shoes at the banyan tree. The private rocky riverbank below is pure paradise.'
  },
  {
    id: 'gem-3',
    name: 'Patna Waterfall Limestone Caverns',
    category: 'Hidden Trail',
    tag: 'Limestone Trail',
    image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
    distance: '5 km past Garud Chatti',
    description: 'A hidden cascade pouring over porous limestone formations with shallow secret rock pools hidden deep within Rajaji forest.',
    tip: 'Wear sturdy grip sandals. Trek takes 20 mins through dense forest canopy.'
  }
];

export default function HiddenGemsSection({ cityName, gems = DEFAULT_GEMS }: HiddenGemsSectionProps) {
  const gemList = gems && gems.length > 0 ? gems : DEFAULT_GEMS;

  return (
    <section id="hidden-gems" className="py-20 bg-[#030712] relative overflow-hidden border-t border-b border-white/5 scroll-mt-24">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-sky-900/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header with mystery tag */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/70 border border-purple-500/30 text-purple-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Sparkles size={13} className="text-purple-400" />
            <span>Off The Beaten Path</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Not Everything Is On Google
          </h2>
          <div className="w-12 h-1 bg-purple-500 rounded-full my-3" />
          <p className="text-slate-400 text-base leading-relaxed">
            Secret cliff beaches, ancient subterranean meditation caves, and secluded jungle trails known only to locals in {cityName}.
          </p>
        </div>

        {/* Gems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {gemList.map((gem) => (
            <div 
              key={gem.id}
              className="group relative rounded-2xl overflow-hidden bg-slate-900/80 border border-white/10 hover:border-purple-500/40 shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
            >
              {/* Photo Header */}
              <div className="relative h-64 w-full overflow-hidden">
                <img 
                  src={gem.image} 
                  alt={gem.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                
                {/* Category Pill */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-2.5 py-1 rounded bg-black/70 backdrop-blur-md border border-white/10 text-white/90 text-[11px] font-bold tracking-wide uppercase">
                    {gem.category}
                  </span>
                </div>

                {/* Distance Badge */}
                <div className="absolute top-4 right-4 z-10">
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-black/70 backdrop-blur-md border border-white/10 text-purple-300 text-[11px] font-semibold">
                    <MapPin size={11} />
                    {gem.distance}
                  </span>
                </div>
              </div>

              {/* Gem Content */}
              <div className="p-6 flex-1 flex flex-col justify-between bg-slate-950/90">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors mb-3">
                    {gem.name}
                  </h3>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    <span className="px-2.5 py-1 rounded-md bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold">
                      🔒 {gem.tag}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-white/10 text-slate-300 text-xs font-medium">
                      🚶 Unmarked Trail
                    </span>
                  </div>
                </div>

                {/* Pro tip card */}
                <div className="mt-3 p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs text-purple-200/90 leading-relaxed">
                  <div className="font-bold text-purple-300 uppercase tracking-wider text-[10px] mb-1 flex items-center gap-1">
                    <Eye size={12} /> Local Pro Tip
                  </div>
                  {gem.tip}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
