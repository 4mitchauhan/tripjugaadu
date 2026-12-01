'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, ChevronRight, Compass } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';

interface DestinationNavbarProps {
  cityName: string;
  stateName: string;
}

export default function DestinationNavbar({ cityName, stateName }: DestinationNavbarProps) {
  const { openDrawer, itemCount } = useTripCart();

  return (
    <header className="fixed top-0 inset-x-0 z-50 transition-all duration-300 bg-slate-950/75 backdrop-blur-xl border-b border-white/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Left: Brand Logo & Breadcrumb */}
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-display font-black text-2xl tracking-wider text-white group-hover:text-cyan-400 transition-colors uppercase">
                TRIPJUGAADU
              </span>
            </Link>

            {/* Breadcrumb (Desktop) */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 pl-4 border-l border-white/15 font-medium">
              <Link href="/" className="hover:text-white transition-colors">India</Link>
              <ChevronRight size={12} className="text-slate-600" />
              <span className="text-slate-400">{stateName}</span>
              <ChevronRight size={12} className="text-slate-600" />
              <span className="text-cyan-400 font-bold">{cityName}</span>
            </div>
          </div>

          {/* Center Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Link href="#overview" className="hover:text-cyan-400 transition-colors">Explore</Link>
            <Link href="#adventures" className="hover:text-cyan-400 transition-colors">Adventures</Link>
            <Link href="#stays" className="hover:text-cyan-400 transition-colors">Stays</Link>
            <Link href="#places" className="hover:text-cyan-400 transition-colors">Must Visit</Link>
            <Link href="#map" className="hover:text-cyan-400 transition-colors">Map</Link>
          </nav>

          {/* Right: My Trip & Action */}
          <div className="flex items-center gap-3">
            <button
              onClick={openDrawer}
              className="relative px-3.5 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/10 transition-all hover:scale-105 active:scale-95"
              aria-label="Open Trip Builder Cart"
            >
              <ShoppingBag size={15} className="text-cyan-400" />
              <span>My Trip</span>
              {itemCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black flex items-center justify-center animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-block px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-bold uppercase tracking-wider transition-all"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
