'use client';

import React from 'react';
import { MapPin, Star, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { NearbyPlace } from '@/lib/destinationProfiles';

interface MustVisitSectionProps {
  destinationName: string;
  places: NearbyPlace[];
}

export default function MustVisitSection({ destinationName, places }: MustVisitSectionProps) {
  // If no places provided, fallback
  const displayPlaces = places.length > 0 ? places : [];
  const featuredPlace = displayPlaces[0];
  const standardPlaces = displayPlaces.slice(1, 6);

  return (
    <section id="must-visit" className="scroll-mt-24 py-16 bg-[#040D1E]/60 text-[#F8FAFC]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-extrabold block mb-1">
            Iconic Landmarks & Scenery
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-['Bebas_Neue'] uppercase text-white leading-tight">
            Don't Leave Without Seeing These
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            The defining monuments, sacred ghats, and natural wonders that give {destinationName} its legendary soul.
          </p>
        </div>

        {/* Magazine-Style Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Large Featured Card (Spans 7 cols on desktop) */}
          {featuredPlace && (
            <div className="md:col-span-7 group relative min-h-[380px] sm:min-h-[440px] rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-400/50 shadow-2xl transition-all duration-500 flex flex-col justify-between p-6 sm:p-8">
              <img
                src={featuredPlace.image}
                alt={featuredPlace.name}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/30" />

              {/* Top Tags */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 backdrop-blur-md text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={13} /> Featured Landmark
                </span>
                <span className="text-xs font-semibold text-white/80 bg-black/60 px-3 py-1 rounded-full backdrop-blur-md">
                  {featuredPlace.category}
                </span>
              </div>

              {/* Bottom Content */}
              <div className="relative z-10 space-y-2 max-w-xl">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
                  <MapPin size={13} />
                  <span>{featuredPlace.distance}</span>
                  <span>•</span>
                  <span>{featuredPlace.travelTime}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-['Bebas_Neue'] uppercase text-white tracking-wide">
                  {featuredPlace.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 line-clamp-3 leading-relaxed">
                  {featuredPlace.description}
                </p>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-amber-300 font-bold flex items-center gap-1">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    <span>{featuredPlace.rating.toFixed(1)}</span>
                  </span>
                  <span className="text-xs font-bold text-cyan-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Explore Place</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Right Column: 2 Stacked Medium Cards */}
          <div className="md:col-span-5 flex flex-col gap-5">
            {standardPlaces.slice(0, 2).map((place) => (
              <div
                key={place.id}
                className="group relative flex-1 min-h-[200px] rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-400/50 shadow-xl transition-all duration-300 p-5 flex flex-col justify-between"
              >
                <img
                  src={place.image}
                  alt={place.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/30" />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 backdrop-blur-md">
                    {place.vibeTag}
                  </span>
                  <span className="text-[11px] text-amber-300 font-bold flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-md">
                    <Star size={11} className="fill-amber-400 text-amber-400" /> {place.rating.toFixed(1)}
                  </span>
                </div>

                <div className="relative z-10 space-y-1">
                  <span className="text-[10px] text-cyan-300 flex items-center gap-1">
                    <MapPin size={10} /> {place.distance}
                  </span>
                  <h4 className="text-lg font-bold text-white leading-snug line-clamp-1 group-hover:text-cyan-200 transition-colors">
                    {place.name}
                  </h4>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {place.highlights.slice(0, 2).map((h, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-black/60 border border-white/10 text-slate-200 font-medium">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row of 3 Smaller Cards */}
        {standardPlaces.length > 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
            {standardPlaces.slice(2).map((place) => (
              <div
                key={place.id}
                className="group relative h-64 rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-400/50 shadow-xl transition-all duration-300 p-5 flex flex-col justify-between"
              >
                <img
                  src={place.image}
                  alt={place.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30" />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-black/60 border border-white/10 text-white/80 backdrop-blur-md">
                    {place.category}
                  </span>
                  <span className="text-[11px] text-amber-300 font-bold flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-md">
                    <Star size={11} className="fill-amber-400 text-amber-400" /> {place.rating.toFixed(1)}
                  </span>
                </div>

                <div className="relative z-10 space-y-1">
                  <span className="text-[10px] text-cyan-300 flex items-center gap-1">
                    <MapPin size={10} /> {place.distance}
                  </span>
                  <h4 className="text-base font-bold text-white leading-snug line-clamp-1 group-hover:text-cyan-200 transition-colors">
                    {place.name}
                  </h4>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {place.highlights.slice(0, 2).map((h, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-black/60 border border-white/10 text-slate-200 font-medium">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
