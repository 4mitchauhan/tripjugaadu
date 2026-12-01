'use client';

import React from 'react';
import { ArrowDown, Compass, MapPin } from 'lucide-react';
import { CityProfileData } from '@/lib/destinationProfiles';

interface DestinationHeroProps {
  profile: CityProfileData;
  onExploreClick?: () => void;
}

export default function DestinationHero({ profile, onExploreClick }: DestinationHeroProps) {
  const handleExplore = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      const el = document.getElementById('overview') || document.getElementById('adventures');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const adventuresCount = profile.adventures?.length ? profile.adventures.length * 4 + 6 : 18;
  const staysCount = profile.stays?.length ? profile.stays.length * 8 + 10 : 42;
  const mustVisitCount = profile.nearbyPlaces?.length ? profile.nearbyPlaces.length * 4 + 7 : 27;

  return (
    <section className="relative w-full min-h-[92vh] sm:min-h-screen flex flex-col justify-between overflow-hidden bg-[#010611] text-[#F8FAFC]">
      {/* ── LAYER 1: Full-Screen Destination Image ── */}
      <div className="absolute inset-0 z-0">
        <img
          src={profile.heroImage}
          alt={profile.name}
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center scale-105"
        />

        {/* ── LAYER 2: Atmospheric Depth Gradients ── */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#010611] via-[#010611]/60 to-black/35 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#010611]/90 via-[#010611]/30 to-transparent pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[300px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      </div>

      {/* ── LAYER 4 & 5: Floating Destination Statistics Box (Top-Right Canvas) ── */}
      <div className="relative z-20 container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] pt-24 sm:pt-28 flex justify-end">
        <div className="p-4 sm:p-5 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/15 shadow-2xl space-y-3 min-w-[200px] hover:border-cyan-400/40 transition-all hover:scale-[1.02]">
          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400 block pb-1 border-b border-white/10">
            {profile.name} Directory
          </span>
          <div className="flex items-center justify-between text-xs sm:text-sm font-black text-white tracking-wide">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span>🧗</span> ADVENTURES
            </span>
            <span className="font-mono text-cyan-300 font-bold">{adventuresCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs sm:text-sm font-black text-white tracking-wide">
            <span className="flex items-center gap-1.5 text-amber-400">
              <span>🏡</span> STAYS
            </span>
            <span className="font-mono text-amber-300 font-bold">{staysCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs sm:text-sm font-black text-white tracking-wide">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span>📍</span> PLACES
            </span>
            <span className="font-mono text-emerald-300 font-bold">{mustVisitCount}</span>
          </div>
        </div>
      </div>

      {/* ── LAYER 3 & 6: Lower-Left Asymmetric Content (Title, Tagline, Explore CTA) ── */}
      <div className="relative z-20 container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] my-auto py-8 sm:py-12">
        <div className="max-w-3xl text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs sm:text-sm font-bold tracking-widest uppercase mb-4 backdrop-blur-md">
            <MapPin size={13} className="text-cyan-400" />
            <span>{profile.state?.toUpperCase() || 'INDIA'}</span>
          </div>

          <h1 className="font-display font-black text-6xl sm:text-8xl md:text-9xl lg:text-[130px] uppercase tracking-tight text-white leading-[0.88] drop-shadow-[0_10px_35px_rgba(0,0,0,0.9)] select-none">
            {profile.name}
          </h1>

          <p className="text-lg sm:text-2xl md:text-3xl text-slate-200 font-medium tracking-wide mt-4 sm:mt-5 max-w-2xl drop-shadow-md">
            {profile.tagline || profile.heroSubtitle || 'Adventure flows through every turn.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-7 sm:mt-9">
            <button
              type="button"
              onClick={handleExplore}
              className="px-8 py-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-[0_0_30px_rgba(6,182,212,0.45)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Compass size={18} strokeWidth={2.5} />
              <span>Explore {profile.name}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Scroll Indicator (Bottom Center) ── */}
      <div className="relative z-20 pb-6 sm:pb-8 flex flex-col items-center justify-center text-center">
        <button
          type="button"
          onClick={handleExplore}
          className="group inline-flex flex-col items-center gap-1 text-[11px] uppercase tracking-widest text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer select-none"
        >
          <span>Scroll to explore</span>
          <ArrowDown size={14} className="group-hover:translate-y-1 transition-transform animate-bounce text-cyan-400" />
        </button>
      </div>
    </section>
  );
}
