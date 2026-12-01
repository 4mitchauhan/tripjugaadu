'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { RelatedDestination } from '@/lib/destinationProfiles';

interface RelatedDestinationsSectionProps {
  currentCityId: string;
  destinations?: RelatedDestination[];
}

const DEFAULT_RELATED: RelatedDestination[] = [
  {
    id: 'tehri',
    name: 'Tehri',
    state: 'Uttarakhand',
    vibe: 'Emerald Lake & Jet Skiing 🚤',
    image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=800&q=80',
    distanceFromHere: '75 km (2.5 hrs scenic drive)'
  },
  {
    id: 'manali',
    name: 'Manali',
    state: 'Himachal Pradesh',
    vibe: 'Pine Valleys & High Passes 🏔️',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
    distanceFromHere: '480 km (Overnight mountain bus)'
  },
  {
    id: 'kasol',
    name: 'Kasol',
    state: 'Himachal Pradesh',
    vibe: 'Parvati River & Hippie Cafes 🌲',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    distanceFromHere: '450 km (Parvati Valley)'
  },
  {
    id: 'mussoorie',
    name: 'Mussoorie',
    state: 'Uttarakhand',
    vibe: 'Queen of Hills & Mist 👑',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80',
    distanceFromHere: '78 km (2 hrs drive)'
  }
];

export default function RelatedDestinationsSection({ currentCityId, destinations = DEFAULT_RELATED }: RelatedDestinationsSectionProps) {
  const filtered = destinations.filter(d => d.id !== currentCityId);

  return (
    <section className="py-20 bg-[#040810] relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white mb-2">
              Explore nearby destinations
            </h2>
            <div className="w-12 h-1 bg-sky-500 rounded-full my-3" />
            <p className="text-slate-400 text-sm sm:text-base">
              Discover nearby destinations to add to your itinerary.
            </p>
          </div>

          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-bold text-xs uppercase tracking-wider transition-colors self-start md:self-end"
          >
            View all destinations <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.slice(0, 4).map((dest) => (
            <Link
              key={dest.id}
              href={`/destination/${dest.id}`}
              className="group relative h-80 rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-sky-500/50 shadow-xl transition-all duration-300 hover:-translate-y-1.5"
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <div className="absolute top-4 left-4">
                <span className="px-2.5 py-1 rounded bg-black/70 backdrop-blur-md text-[10px] font-bold text-sky-300 uppercase tracking-wider border border-white/10">
                  {dest.vibe}
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center gap-1 text-[11px] text-slate-300 font-medium mb-1">
                  <MapPin size={11} className="text-sky-400" />
                  <span>{dest.state} • {dest.distanceFromHere}</span>
                </div>
                <h3 className="font-display font-black text-2xl uppercase tracking-tight text-white group-hover:text-sky-300 transition-colors">
                  {dest.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
