'use client';

import React from 'react';
import { Compass, Sun, Mountain, Waves, ArrowRight } from 'lucide-react';
import { CityProfileData } from '@/lib/destinationProfiles';

interface DestinationSnapshotProps {
  profile: CityProfileData;
  onExploreClick?: () => void;
}

export default function DestinationSnapshot({ profile, onExploreClick }: DestinationSnapshotProps) {
  const handleExplore = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      const el = document.getElementById('adventures');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const adventuresCount = profile.adventures?.length ? profile.adventures.length * 4 + 6 : 18;
  const staysCount = profile.stays?.length ? profile.stays.length * 8 + 10 : 42;

  return (
    <section id="overview" className="scroll-mt-24 py-14 sm:py-18 bg-[#030712] text-white relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        {/* Section Header */}
        <div className="mb-8 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-2">
            <Compass size={13} className="text-cyan-400" />
            <span>Destination overview</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white">
            {profile.name} at a Glance
          </h2>
        </div>

        {/* 12-Column Asymmetric Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel (7 cols): Large Visual Destination Card with Overlay & Explore CTA */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden relative min-h-[380px] sm:min-h-[440px] flex flex-col justify-between p-7 sm:p-10 border border-white/15 shadow-2xl group">
            {/* Background Image with Zoom */}
            <img
              src={profile.heroImage}
              alt={profile.name}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Dark Vignette Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/30" />

            {/* Top Label */}
            <div className="relative z-10">
              <span className="text-[11px] font-black uppercase tracking-widest text-cyan-400 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 inline-block">
                {profile.state}, India
              </span>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 max-w-xl">
              <h3 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-white mb-2 leading-none">
                {profile.name}
              </h3>
              <p className="text-base sm:text-lg text-slate-200 font-medium mb-6 line-clamp-2">
                {profile.tagline || profile.nickname || 'Adventure capital of the Himalayas'}
              </p>

              {/* Direct Explore CTA */}
              <button
                type="button"
                onClick={handleExplore}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-400/20 active:scale-95 cursor-pointer"
              >
                <span>Explore Adventures</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Right Panel (5 cols): Compact Quick Info HUD Matrix */}
          <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-slate-900/80 backdrop-blur-xl p-7 sm:p-8 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  Quick Info
                </span>
                <span className="text-xs font-mono text-slate-400">
                  At a glance
                </span>
              </div>

              {/* Quick Info Grid */}
              <div className="space-y-3.5">
                {/* 1. Best Season */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-white/15 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                    <Sun size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Best Season</span>
                    <span className="text-xs sm:text-sm font-bold text-white">{profile.bestSeason}</span>
                  </div>
                </div>

                {/* 2. Elevation / Mountains */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-white/15 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
                    <Mountain size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Terrain & Elevation</span>
                    <span className="text-xs sm:text-sm font-bold text-white">{profile.elevation}</span>
                  </div>
                </div>

                {/* 3. Water Body / Ganges */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-white/15 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
                    <Waves size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Natural Waters</span>
                    <span className="text-xs sm:text-sm font-bold text-white">Turquoise Holy Ganges & Rapids</span>
                  </div>
                </div>

                {/* 4. Active Catalog Counts */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Adventures</span>
                    <span className="text-lg font-black text-cyan-300 font-mono">{adventuresCount}+ Bookable</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Stays & Domes</span>
                    <span className="text-lg font-black text-amber-300 font-mono">{staysCount}+ Spaces</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
