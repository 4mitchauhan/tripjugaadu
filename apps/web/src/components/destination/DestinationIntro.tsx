'use client';

import React from 'react';
import { Sparkles, Mountain, Sun, Compass, Waves, CheckCircle2, MapPin } from 'lucide-react';
import { CityProfileData } from '@/lib/destinationProfiles';

interface DestinationIntroProps {
  profile: CityProfileData;
}

export default function DestinationIntro({ profile }: DestinationIntroProps) {
  const visualFacts = profile.visualFacts || [
    { icon: '🏔️', label: 'Himalayan Foothills' },
    { icon: '🌊', label: 'Turquoise Ganges' },
    { icon: '🧗', label: 'Extreme Adventure' },
    { icon: '🧘', label: 'World Yoga Capital' },
    { icon: '🌅', label: 'Sacred Evening Aarti' },
  ];

  return (
    <section id="overview" className="scroll-mt-24 py-16 md:py-20 bg-[#030712] text-white relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Compass size={13} className="text-cyan-400" />
            <span>Destination DNA</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Why {profile.name}?
          </h2>
          <div className="w-16 h-1 bg-cyan-400 rounded-full my-3" />
        </div>

        {/* Visual Bento Grid Layout (Less text, maximum visual UI) */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {/* Bento Tile 1: Visual Poster with Quote (Span 2 cols on md+) */}
          <div className="md:col-span-2 lg:col-span-2 relative rounded-3xl overflow-hidden border border-white/10 bg-slate-900 min-h-[300px] sm:min-h-[340px] flex flex-col justify-between p-6 sm:p-8 shadow-xl group">
            <img
              src={profile.heroImage}
              alt={profile.name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/30" />

            {/* Top Tag */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-400/40 text-cyan-300 text-xs font-bold tracking-wide uppercase">
                {profile.name}, {profile.state}
              </span>
            </div>

            {/* Bottom Quote & Chips */}
            <div className="relative z-10">
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-white leading-tight mb-4">
                "{profile.tagline || 'Where the Ganges meets adventure and spirit.'}"
              </h3>

              {/* Visual Facts Pill Strip */}
              <div className="flex flex-wrap gap-2">
                {visualFacts.map((fact, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-semibold text-slate-100"
                  >
                    <span>{fact.icon}</span>
                    <span>{fact.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bento Tile 2: Visual Altitude & Weather Card */}
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 sm:p-7 flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400 block mb-2">
                Terrain & Climate
              </span>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0">
                  <Mountain size={22} />
                </div>
                <div>
                  <span className="text-2xl font-display font-black text-white block">
                    {profile.elevation}
                  </span>
                  <span className="text-xs text-slate-400">Above Sea Level</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Sun size={22} />
                </div>
                <div>
                  <span className="text-lg font-bold text-white block">
                    {profile.weather || '🌤️ 22°C Ideal'}
                  </span>
                  <span className="text-xs text-slate-400">{profile.bestSeason}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-white/5">
              <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                ✓ Open Year Round
              </span>
            </div>
          </div>

          {/* Bento Tile 3: Key Milestone Visual Badge Card */}
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 sm:p-7 flex flex-col justify-between shadow-xl">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400 block mb-3">
                Cultural Milestones
              </span>

              <div className="space-y-4">
                {[
                  { era: 'Vedic Era', label: 'Sacred River Sages', icon: '🕉️' },
                  { era: '1929 CE', label: 'Lakshman Jhula Bridge', icon: '🌉' },
                  { era: '1968 CE', label: 'The Beatles Ashram Album', icon: '🎸' },
                  { era: 'Present', label: 'Asia Adventure Capital', icon: '⚡' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono text-cyan-400 block">{item.era}</span>
                      <span className="text-xs font-bold text-white truncate block">{item.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <CheckCircle2 size={13} className="text-cyan-400" />
                <span>Vegetarian & Sacred Zone</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
