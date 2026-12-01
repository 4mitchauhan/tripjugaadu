'use client';

import React, { useState } from 'react';
import { Palette, Map, Users, Coins, ChevronDown, ChevronUp, Sun, Sparkles } from 'lucide-react';
import { CityProfileData } from '@/lib/destinationProfiles';

interface CityProfileHeaderProps {
  profile: CityProfileData;
}

export default function CityProfileHeader({ profile }: CityProfileHeaderProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Dynamic values with perfect fallbacks matching the mockup
  const theme = profile.theme || 'Romantic / Adventure';
  const area = profile.area || profile.elevation || '55673 km²';
  const population = profile.population || '6.856 million';
  const currency = profile.currency || 'Indian Rupee';
  const temperature = profile.temperature || '28 C';
  const timezone = profile.timezone || 'GMT+5.30 hours';
  const nickname = profile.nickname || profile.tagline || 'City of mountains';

  return (
    <div className="relative w-full overflow-hidden bg-white text-slate-900">
      {/* ── TOP HERO PHOTO SECTION ── */}
      <div className="relative w-full min-h-[620px] sm:min-h-[700px] md:min-h-[780px] lg:min-h-[840px] flex flex-col justify-between overflow-hidden">
        {/* Background Scenic Mountain Landscape Photo */}
        <div className="absolute inset-0 z-0">
          <img
            src={profile.heroImage}
            alt={profile.name}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center scale-105"
          />
          {/* Subtle Contrast Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/20 to-black/50" />
        </div>

        {/* ── TOP-RIGHT FLOATING WEATHER PILL BADGE ── */}
        <div className="relative z-10 pt-20 sm:pt-24 pr-4 sm:pr-8 lg:pr-12 flex justify-end">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-lg border border-white/40 text-slate-800 text-xs sm:text-sm font-semibold tracking-wide">
            {/* Sun Icon with Rays */}
            <div className="relative flex items-center justify-center text-amber-500">
              <Sun size={18} className="fill-amber-400 text-amber-500 animate-spin-slow" />
            </div>
            <span>
              {temperature} / {timezone}
            </span>
          </div>
        </div>

        {/* ── CENTER: HANDWRITTEN BRUSH TITLE & SUBTITLE ── */}
        <div className="relative z-10 container mx-auto px-4 my-auto text-center flex flex-col items-center justify-center py-10">
          <h1 className="font-script text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-white font-normal drop-shadow-[0_4px_28px_rgba(0,0,0,0.9)] tracking-wider leading-none select-none">
            {profile.name}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-white/95 font-medium tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] mt-3">
            {nickname}
          </p>
        </div>

        {/* ── BOTTOM INFO BAR: 4 METRIC COLUMNS (Directly Over Photo) ── */}
        <div className="relative z-10 pb-16 sm:pb-20 md:pb-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 items-center text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {/* Column 1: Theme */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                  <Palette size={20} className="text-white" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-white block leading-tight">
                    Theme
                  </span>
                  <span className="text-xs text-white/85 font-normal block leading-tight mt-0.5">
                    {theme}
                  </span>
                </div>
              </div>

              {/* Column 2: Area */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                  <Map size={20} className="text-white" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-white block leading-tight">
                    Area
                  </span>
                  <span className="text-xs text-white/85 font-normal block leading-tight mt-0.5">
                    {area}
                  </span>
                </div>
              </div>

              {/* Column 3: Population */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                  <Users size={20} className="text-white" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-white block leading-tight">
                    Population
                  </span>
                  <span className="text-xs text-white/85 font-normal block leading-tight mt-0.5">
                    {population}
                  </span>
                </div>
              </div>

              {/* Column 4: Currency */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                  <Coins size={20} className="text-white" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-white block leading-tight">
                    Currency
                  </span>
                  <span className="text-xs text-white/85 font-normal block leading-tight mt-0.5">
                    {currency}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── TORN PAPER / RIPPED BRUSH STROKE EDGE MASK ── */}
        <div className="absolute inset-x-0 bottom-0 z-20 pointer-events-none translate-y-1">
          {/* Subtle Shadow Layer Behind Torn Paper */}
          <svg
            viewBox="0 0 1440 90"
            fill="none"
            preserveAspectRatio="none"
            className="w-full h-12 sm:h-16 md:h-20 text-black/25 fill-current transform -translate-y-1 opacity-40"
          >
            <path d="M0,35 Q18,48 35,32 Q60,52 85,28 Q115,55 145,34 Q175,49 205,30 Q240,58 275,32 Q315,54 350,30 Q390,56 425,33 Q465,58 505,31 Q545,55 585,32 Q625,57 665,33 Q705,58 745,30 Q785,56 825,32 Q865,57 905,31 Q945,56 985,33 Q1025,57 1065,30 Q1105,58 1145,32 Q1185,55 1225,31 Q1265,57 1305,33 Q1345,56 1385,30 Q1415,48 1440,32 L1440,90 L0,90 Z" />
          </svg>

          {/* Solid White Torn Paper Edge */}
          <svg
            viewBox="0 0 1440 90"
            fill="none"
            preserveAspectRatio="none"
            className="w-full h-12 sm:h-16 md:h-20 text-white fill-current -mt-12 sm:-mt-16 md:-mt-20"
          >
            <path d="M0,32 Q20,46 38,29 Q63,50 88,26 Q118,52 148,31 Q178,47 208,28 Q242,55 278,29 Q318,52 352,28 Q392,54 428,30 Q468,56 508,29 Q548,53 588,30 Q628,55 668,31 Q708,56 748,28 Q788,54 828,30 Q868,55 908,29 Q948,54 988,31 Q1028,55 1068,28 Q1108,56 1148,30 Q1188,53 1228,29 Q1268,55 1308,31 Q1348,54 1388,28 Q1418,46 1440,30 L1440,90 L0,90 Z" />
          </svg>
        </div>
      </div>

      {/* ── WHITE WELCOME SECTION (Below Torn Paper Edge) ── */}
      <div className="relative z-20 bg-white text-slate-800 py-14 sm:py-18 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl text-center">
          {/* Handwritten Brush Title: Welcome to [Destination] */}
          <h2 className="font-script text-4xl sm:text-5xl md:text-6xl text-slate-900 font-normal mb-5 leading-tight select-none">
            Welcome to {profile.name}
          </h2>

          {/* Editorial Paragraph */}
          <p className="text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl mx-auto font-normal">
            {profile.intro}
          </p>

          {/* Smooth Expandable "Read More" Accordion */}
          {isExpanded && (
            <div className="mt-6 pt-6 border-t border-slate-100 text-left space-y-5 animate-fade-in text-slate-700 text-sm sm:text-base leading-relaxed max-w-3xl mx-auto">
              {profile.history?.originStory && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-sky-600 mb-1">
                    Origin & Folklore
                  </h4>
                  <p>{profile.history.originStory}</p>
                </div>
              )}

              {profile.history?.culturalSignificance && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-sky-600 mb-1">
                    Cultural Significance
                  </h4>
                  <p>{profile.history.culturalSignificance}</p>
                </div>
              )}

              {profile.history?.funFact && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs sm:text-sm font-medium">
                  <span className="font-bold uppercase tracking-wider block text-[11px] text-amber-800 mb-1">
                    💡 Fascinating Fact
                  </span>
                  {profile.history.funFact}
                </div>
              )}
            </div>
          )}

          {/* Read More / Read Less Toggle Link */}
          <div className="mt-5">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center gap-1.5 text-sky-500 hover:text-sky-600 font-medium text-sm transition-colors cursor-pointer select-none"
            >
              <span>{isExpanded ? 'Read Less' : 'Read More'}</span>
              {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
