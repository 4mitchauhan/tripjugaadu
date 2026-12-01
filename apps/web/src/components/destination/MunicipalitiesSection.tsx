'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, MapPin, Sparkles, X, ArrowUpRight } from 'lucide-react';
import { CityProfileData, CityMunicipality } from '@/lib/destinationProfiles';

interface MunicipalitiesSectionProps {
  profile: CityProfileData;
}

export default function MunicipalitiesSection({ profile }: MunicipalitiesSectionProps) {
  const [selectedMunicipality, setSelectedMunicipality] = useState<CityMunicipality | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  // Fallback generation if profile doesn't have custom municipalities
  const items: CityMunicipality[] = (profile.municipalities && profile.municipalities.length > 0)
    ? profile.municipalities
    : [
        {
          id: 'def-1',
          name: `${profile.name} Valley Core`,
          region: `REGION ${profile.state.toUpperCase()} CENTRAL`,
          image: profile.heroImage,
          description: `The beating heart of ${profile.name}, featuring historic streets, lively local bazaars, and scenic riverside viewpoints.`,
        },
        {
          id: 'def-2',
          name: 'Northern Ridge & Sanctuary',
          region: `REGION ${profile.state.toUpperCase()} NORTH`,
          image: profile.stays[0]?.image || profile.heroImage,
          description: 'Elevated alpine ridgelines with pine woods, sunrise viewpoints, and luxury nature stays.',
        },
        {
          id: 'def-3',
          name: 'River Canyon & Rapids',
          region: `REGION ADVENTURE BELT`,
          image: profile.adventures[0]?.image || profile.heroImage,
          description: 'Carved canyon passes, roaring river rapids, and high-adrenaline outdoor launchpads.',
        },
        {
          id: 'def-4',
          name: 'Eastern Village Hamlets',
          region: `REGION EAST HIGHLANDS`,
          image: profile.nearbyPlaces[0]?.image || profile.heroImage,
          description: 'Authentic stone and cedar mountain hamlets preserved through centuries of mountain culture.',
        },
        {
          id: 'def-5',
          name: 'Sacred Foothills & Shrines',
          region: `REGION SOUTHERN RIDGE`,
          image: profile.nearbyPlaces[1]?.image || profile.heroImage,
          description: 'Ancient stone shrines, spiritual meditation caves, and peaceful mountain walks.',
        },
        {
          id: 'def-6',
          name: 'High Altitude Pass & Meadows',
          region: `REGION ALPINE CREST`,
          image: profile.adventures[1]?.image || profile.heroImage,
          description: 'Snow-clad passes, alpine wild meadows, and starry night campsites.',
        },
        {
          id: 'def-7',
          name: 'Eco Forest & Hidden Falls',
          region: `REGION WEST WOODS`,
          image: profile.stays[1]?.image || profile.heroImage,
          description: 'Lush biodiversity corridors with hidden waterfalls and secluded boutique chalets.',
        },
      ];

  // We can paginate if items > 7, or cycle
  const itemsPerPage = 7;
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const displayedItems = items.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);

  const handleNextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const handlePrevPage = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const scrollToSection = (sectionId: string) => {
    setSelectedMunicipality(null);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full bg-[#f8fafc] text-slate-800 pt-8 sm:pt-10 pb-16 sm:pb-20 overflow-hidden select-none border-b border-slate-200/70">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10">
        
        {/* ── TOP CENTER CONTEXT HEADER ── */}
        <div className="text-center mb-6 sm:mb-8">
          <p className="text-xs sm:text-sm font-normal text-slate-500 tracking-wide">
            Search results for &lsquo;{profile.name}&rsquo;
          </p>
        </div>

        {/* ── SECTION TITLE: MUNICIPALITIES ── */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-slate-800 tracking-tight">
            Municipalities
          </h2>

          {/* Page Indicator if multiple pages */}
          {totalPages > 1 && (
            <span className="text-xs font-medium text-slate-400">
              {currentPage + 1} / {totalPages}
            </span>
          )}
        </div>

        {/* ── CARD GRID WITH FLOATING ARROW ── */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayedItems.map((item, index) => (
              <div
                key={item.id || index}
                onClick={() => setSelectedMunicipality(item)}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl aspect-[4/3] sm:aspect-[4/3.2] shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-slate-200/80 bg-slate-200"
              >
                {/* Photo Background with smooth scale */}
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-500"
                />

                {/* Dark Vignette & Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent group-hover:from-black/90 group-hover:via-black/50 transition-colors" />

                {/* Card Bottom Content */}
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-left">
                  {/* Small Uppercase Region Badge */}
                  <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-slate-300 block mb-0.5 truncate drop-shadow-sm">
                    {item.region}
                  </span>

                  {/* Bold White Municipality Title */}
                  <h3 className="text-white font-bold text-sm sm:text-base leading-snug line-clamp-2 drop-shadow group-hover:text-cyan-300 transition-colors">
                    {item.name}
                  </h3>
                </div>

                {/* Subtle Hover Indicator Pill */}
                <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 backdrop-blur-md rounded-full p-1 text-white border border-white/30">
                  <ArrowUpRight size={14} />
                </div>
              </div>
            ))}

            {/* ── 8th SLOT ON DESKTOP: If 7 items, provide a creative Discover More or Empty space matching reference ── */}
            {displayedItems.length === 7 && (
              <div
                onClick={handleNextPage}
                className="hidden lg:flex flex-col items-center justify-center rounded-xl sm:rounded-2xl aspect-[4/3] sm:aspect-[4/3.2] border-2 border-dashed border-slate-200/90 hover:border-slate-300 bg-white/40 hover:bg-white/80 transition-all cursor-pointer p-4 text-center group"
              >
                <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-600 group-hover:scale-110 group-hover:text-sky-600 transition-all mb-2">
                  <ChevronRight size={20} className="stroke-[2.5]" />
                </div>
                <span className="text-xs font-semibold text-slate-700 block">
                  More Regions
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Explore full district map
                </span>
              </div>
            )}
          </div>

          {/* ── FLOATING CIRCULAR NEXT ARROW BUTTON (Matches Reference Screenshot) ── */}
          <button
            onClick={handleNextPage}
            aria-label="Next Municipalities"
            className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-lg border border-slate-200/80 flex items-center justify-center text-slate-700 hover:text-slate-950 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
          >
            <ChevronRight size={20} className="stroke-[2.5]" />
          </button>

          {/* Previous Arrow if paged */}
          {currentPage > 0 && (
            <button
              onClick={handlePrevPage}
              aria-label="Previous Municipalities"
              className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-lg border border-slate-200/80 flex items-center justify-center text-slate-700 hover:text-slate-950 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            >
              <ChevronLeft size={20} className="stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>

      {/* ── SUBTLE ARCHITECTURAL / TOWN SKYLINE SILHOUETTE ALONG BOTTOM ── */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none z-0 overflow-hidden leading-none opacity-45 sm:opacity-55">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-16 sm:h-20 md:h-24 text-slate-200/80 fill-current"
        >
          {/* Subtle Silhouette of mountain peaks & village/town buildings matching screenshot */}
          <path d="M0,120 L0,95 L40,82 L80,95 L120,65 L140,85 L180,50 L220,95 L270,75 L310,95 L360,60 L410,90 L460,70 L510,95 L550,85 L600,55 L650,90 L710,72 L760,95 L820,62 L870,95 L920,78 L970,55 L1020,90 L1080,70 L1130,95 L1190,58 L1240,90 L1300,75 L1360,95 L1400,82 L1440,95 L1440,120 Z" />
          {/* Subtle building rectangles and spires */}
          <rect x="980" y="45" width="28" height="75" rx="1" fill="#cbd5e1" opacity="0.35" />
          <rect x="1015" y="60" width="35" height="60" rx="1" fill="#cbd5e1" opacity="0.25" />
          <rect x="1150" y="50" width="22" height="70" rx="1" fill="#cbd5e1" opacity="0.3" />
          <polygon points="1161,35 1150,50 1172,50" fill="#94a3b8" opacity="0.3" />
          <rect x="1220" y="68" width="40" height="52" rx="1" fill="#cbd5e1" opacity="0.25" />
        </svg>
      </div>

      {/* ── MODAL PREVIEW DIALOG ON CARD CLICK ── */}
      {selectedMunicipality && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 text-slate-900 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedMunicipality(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md transition-colors"
            >
              <X size={18} />
            </button>

            {/* Photo Header */}
            <div className="relative h-56 w-full">
              <img
                src={selectedMunicipality.image}
                alt={selectedMunicipality.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <span className="text-[11px] font-bold tracking-widest uppercase text-cyan-300 block mb-1">
                  {selectedMunicipality.region}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold leading-tight">
                  {selectedMunicipality.name}
                </h3>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6">
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {selectedMunicipality.description ||
                  `Explore the natural beauty, cultural heritage, and authentic stays around ${selectedMunicipality.name}.`}
              </p>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => scrollToSection('adventures')}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-sky-600 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Sparkles size={16} />
                  <span>Adventures Here</span>
                </button>

                <button
                  onClick={() => scrollToSection('stays')}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <MapPin size={16} />
                  <span>Stays & Retreats</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
