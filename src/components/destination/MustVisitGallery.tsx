'use client';

import React, { useRef, useState } from 'react';
import { MapPin, Star, ArrowRight, Compass, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { NearbyPlace } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem, resolveDestinationMeta } from '@/lib/tripCartTypes';

interface MustVisitGalleryProps {
  destinationName: string;
  places: NearbyPlace[];
}

export default function MustVisitGallery({ destinationName, places }: MustVisitGalleryProps) {
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const scrollRail = (direction: 'left' | 'right') => railRef.current?.scrollBy({ left: direction === 'left' ? -340 : 340, behavior: 'smooth' });

  const displayPlaces = places.length > 0 ? places : [];
  const destMeta = resolveDestinationMeta(destinationName);

  const getBookable = (place: NearbyPlace): BookableItem => ({
    id: `landmark-${place.id}`,
    itemId: `landmark-${place.id}`,
    itemType: 'EXPERIENCE',
    type: 'experience',
    destinationId: destMeta.destinationId,
    destinationName: destMeta.destinationName,
    city: destMeta.destinationName,
    title: place.name,
    image: place.image,
    price: place.numericPrice || 250,
    priceUnit: 'per person',
    duration: place.travelTime,
    maxGuests: 8,
    description: place.highlights.join(' • ')
  });

  return (
    <section id="places" className="scroll-mt-28 py-16 md:py-20 bg-[#02050D] text-[#F8FAFC] relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-2">
              <Compass size={13} className="text-cyan-400" />
              <span>Must-visit places</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-1">Places to visit in {destinationName}</h2>
            <p className="text-slate-400 text-sm max-w-xl">Explore cultural landmarks, natural scenery and local highlights around {destinationName}.</p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-end">
            <span className="hidden sm:block text-xs font-mono text-cyan-400">Select a place to view details</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => scrollRail('left')} aria-label="Previous places" className="w-9 h-9 rounded-full border border-white/15 text-white hover:border-cyan-400/50 hover:text-cyan-300 transition-colors flex items-center justify-center"><ChevronLeft size={18} /></button>
              <button type="button" onClick={() => scrollRail('right')} aria-label="Next places" className="w-9 h-9 rounded-full border border-white/15 text-white hover:border-cyan-400/50 hover:text-cyan-300 transition-colors flex items-center justify-center"><ChevronRight size={18} /></button>
            </div>
          </div>
        </div>

        <div ref={railRef} className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {displayPlaces.map((place, index) => (
            <article key={place.id} className="group relative isolate h-[330px] sm:h-[370px] w-[78vw] sm:w-[270px] lg:w-[290px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-slate-900 text-left transition-all duration-200 hover:-translate-y-1 hover:border-cyan-400/50">
              <button type="button" onClick={() => setSelectedPlace(place)} aria-label={`View ${place.name}`} className="absolute inset-0 z-0 text-left">
                <img src={place.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#010611]/95 via-[#010611]/20 to-[#010611]/15" />
              </button>
              <span className="absolute left-4 top-4 z-20 rounded-full border border-cyan-400/30 bg-[#010611]/65 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-sm">{place.category || place.vibeTag}</span>
              <span className="absolute right-4 top-4 z-20 inline-flex items-center gap-1 rounded-full bg-[#010611]/70 px-2.5 py-1 text-xs font-bold text-amber-300"><Star size={12} className="fill-amber-400 text-amber-400" />{place.rating}</span>
              <span className="absolute inset-x-4 bottom-4 z-20">
                <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-200"><MapPin size={12} className="text-cyan-300" />{place.distance}</span>
                <button type="button" onClick={() => setSelectedPlace(place)} className="block text-left line-clamp-2 font-display text-2xl font-bold leading-tight text-white transition-colors group-hover:text-cyan-200">{place.name}</button>
                <span className="mt-1 block text-[11px] text-slate-300">{place.numericPrice ? `Entry from ₹${place.numericPrice}` : place.entryFee ? `Entry fee ${place.entryFee}` : 'Free entry'}</span>
                <span className="mt-2 flex items-center justify-between gap-2">
                  <button type="button" onClick={() => setSelectedPlace(place)} className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-cyan-300">View details <ArrowRight size={13} /></button>
                  <AddToTripButton item={getBookable(place)} variant="primary" compact />
                </span>
              </span>
              <span className="sr-only">Place {index + 1} of {displayPlaces.length}</span>
            </article>
          ))}
        </div>

        {selectedPlace && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
            <div className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-slate-950 border border-cyan-400/40 shadow-2xl">
              {/* Close Button */}
              <button
                onClick={() => setSelectedPlace(null)}
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              {/* Photo Header */}
              <div className="relative h-64 sm:h-72 w-full overflow-hidden">
                <img
                  src={selectedPlace.image}
                  alt={selectedPlace.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6">
                  <span className="text-xs uppercase font-bold text-cyan-400 block mb-1">
                    {selectedPlace.vibeTag}
                  </span>
                  <h3 className="font-display font-black text-3xl sm:text-4xl uppercase text-white leading-tight">
                    {selectedPlace.name}
                  </h3>
                </div>
              </div>

              {/* Body Content */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Distance</span>
                    <span className="font-bold text-white mt-0.5 block">{selectedPlace.distance}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Drive Time</span>
                    <span className="font-bold text-white mt-0.5 block">{selectedPlace.travelTime}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Best Timing</span>
                    <span className="font-bold text-white mt-0.5 block truncate">{selectedPlace.bestTime}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Entry Fee</span>
                    <span className="font-bold text-cyan-300 mt-0.5 block">{selectedPlace.entryFee || 'Free'}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Key Highlights
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlace.highlights.map((h, i) => (
                      <span key={i} className="px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-medium">
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Add to your destination itinerary
                  </span>
                  <div className="flex items-center gap-3">
                    <AddToTripButton item={getBookable(selectedPlace)} variant="primary" />
                    <button
                      onClick={() => setSelectedPlace(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
