'use client';

import React, { useRef, useState } from 'react';
import { Star, MapPin, ChevronLeft, ChevronRight, Hotel, X } from 'lucide-react';
import { CityStay } from '@/lib/destinationProfiles';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem, resolveDestinationMeta } from '@/lib/tripCartTypes';

interface StayCollectionProps {
  destinationName: string;
  stays: CityStay[];
}

export default function StayCollection({ destinationName, stays }: StayCollectionProps) {
  const [selectedStay, setSelectedStay] = useState<CityStay | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Fallbacks if fewer than 4 stays
  const allStays = stays.length >= 4 ? stays : [
    ...stays,
    {
      id: 'stay-def-1',
      name: 'The Glasshouse on the Ganges',
      location: 'Near Shivpuri, Rishikesh',
      pricePerNight: 8500,
      priceDisplay: '₹8,500',
      rating: 4.9,
      reviewsCount: 145,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      vibeTag: 'River Balconies 🌊',
      amenities: ['Private Beach', 'Lytchee Orchard', 'Yoga Pavilion', 'Spa'],
      description: 'Set in a tropical orchard with private riverfront balconies directly overlooking emerald rapids.',
    },
    {
      id: 'stay-def-2',
      name: 'Stargazer Alpine Glamping Domes',
      location: 'Upper Mohanchatti Gorge',
      pricePerNight: 3500,
      priceDisplay: '₹3,500',
      rating: 4.8,
      reviewsCount: 88,
      image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=800&q=80',
      vibeTag: 'Stargazing ✨',
      amenities: ['360 Star Ceiling', 'Bonfire Pit', 'Heated Bedding'],
      description: 'Geodesic luxury domes pitched high above the canyon rim under unpolluted mountain night skies.',
    },
    {
      id: 'stay-def-3',
      name: 'Ananda Sacred Wellness Estate',
      location: 'Palace Ridge, Narendra Nagar',
      pricePerNight: 24500,
      priceDisplay: '₹24,500',
      rating: 5.0,
      reviewsCount: 210,
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
      vibeTag: 'Royal Ayurveda 👑',
      amenities: ['Maharaja Palace Grounds', 'Hydrotherapy', 'Gourmet Organic'],
      description: 'World-renowned retreat surrounded by Sal forests with panoramic vistas of the Ganges valley.',
    },
    {
      id: 'stay-def-4',
      name: 'Zostel Riverfront Bohemian Hostel',
      location: 'Tapovan, Rishikesh',
      pricePerNight: 950,
      priceDisplay: '₹950',
      rating: 4.7,
      reviewsCount: 420,
      image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
      vibeTag: 'Social Hub 🎒',
      amenities: ['High Speed WiFi', 'Community Jam Sessions', 'Rooftop Cafe'],
      description: 'Vibrant backpacker sanctuary with common room guitar jams and panoramic mountain terraces.',
    },
  ];

  const featured = allStays[0];
  const carouselStays = allStays.slice(1);
  const destMeta = resolveDestinationMeta(destinationName);

  const toBookable = (stay: CityStay): BookableItem => ({
    id: `stay-${stay.id}`,
    itemId: stay.id,
    itemType: 'STAY',
    type: 'stay',
    destinationId: destMeta.destinationId,
    destinationName: destMeta.destinationName,
    city: destMeta.destinationName,
    title: stay.name,
    image: stay.image,
    price: stay.pricePerNight,
    priceUnit: 'per night',
    duration: 'Min 1 Night',
    maxGuests: 4,
    description: stay.amenities.join(' • '),
  });

  const scroll = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const amount = 360;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  return (
    <section id="stays" className="scroll-mt-24 py-14 sm:py-20 bg-[#060a14] text-[#F8FAFC] relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        {/* Section Header */}
        <div className="mb-10 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-2">
            <Hotel size={13} className="text-cyan-400" />
            <span>Accommodation</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white mb-2">
            Stays in {destinationName}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl">
            Compare distinctive stays and find the right base for your trip.
          </p>
        </div>

        {/* ── 1. FEATURED STAY (65% Visual, 35% Information) ── */}
        <div className="rounded-3xl overflow-hidden bg-slate-900 border border-white/15 hover:border-cyan-400/50 shadow-2xl transition-all duration-300 mb-12 group">
          {/* Top 65% Visual Image Canvas */}
          <button type="button" onClick={() => setSelectedStay(featured)} aria-label={`View ${featured.name}`} className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden text-left">
            <img
              src={featured.image}
              alt={featured.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

            {/* Top Rating Badge */}
            <span className="absolute top-4 right-4 z-10">
              <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-bold text-amber-300 shadow-lg">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <span>{featured.rating}</span>
                <span className="text-slate-400 font-normal">({featured.reviewsCount} reviews)</span>
              </span>
            </span>

            {/* Top-Left Sanctuary Badge */}
            <span className="absolute top-4 left-4 z-10">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-400/40 text-cyan-300 text-xs font-black uppercase tracking-wider">
                ⭐ Featured Sanctuary
              </span>
            </span>
          </button>

          {/* Bottom 35% Information Split */}
          <div className="p-6 sm:p-8 bg-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-white/10">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <MapPin size={12} /> {featured.location}
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-black uppercase text-white leading-tight">
                {featured.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl line-clamp-2">
                {featured.description}
              </p>
              {/* Amenities */}
              <div className="flex flex-wrap gap-2 pt-1">
                {featured.amenities.map((am, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] sm:text-[11px] font-medium text-slate-300 px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10"
                  >
                    {am}
                  </span>
                ))}
              </div>
            </div>

            {/* Price & Action Row */}
            <div className="flex md:flex-col items-center md:items-end justify-between gap-4 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-white/10">
              <div className="text-left md:text-right">
                <span className="text-2xl sm:text-3xl font-black text-white font-mono block">
                  {featured.priceDisplay}
                </span>
                <span className="text-xs text-slate-400 font-medium block">Starting price / night</span>
              </div>

              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setSelectedStay(featured)} className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs transition-colors">
                  View stay
                </button>

                <AddToTripButton
                  item={toBookable(featured)}
                  variant="primary"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. HORIZONTAL DISCOVERY CAROUSEL FOR SECONDARY STAYS ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              More stays in {destinationName}
            </h4>

            {/* Carousel Arrow Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                aria-label="Previous stays"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                  canScrollLeft
                    ? 'border-white/20 text-white hover:bg-white/10 cursor-pointer'
                    : 'border-white/5 text-white/20 cursor-not-allowed'
                }`}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                aria-label="Next stays"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                  canScrollRight
                    ? 'border-white/20 text-white hover:bg-white/10 cursor-pointer'
                    : 'border-white/5 text-white/20 cursor-not-allowed'
                }`}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex items-stretch gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {carouselStays.map((stay) => (
              <div
                key={stay.id}
                className="w-72 sm:w-80 shrink-0 rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-cyan-400/40 shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <button type="button" onClick={() => setSelectedStay(stay)} aria-label={`View ${stay.name}`} className="relative h-44 w-full overflow-hidden text-left">
                  <img
                    src={stay.image}
                    alt={stay.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 right-2.5">
                    <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] font-bold text-amber-300 border border-white/10">
                      ⭐ {stay.rating}
                    </span>
                  </span>
                </button>

                <div className="p-4 flex flex-col justify-between flex-1 bg-slate-950">
                  <div className="mb-3">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 block mb-0.5">
                      {stay.location}
                    </span>
                    <button type="button" onClick={() => setSelectedStay(stay)} className="text-left text-sm font-semibold text-white line-clamp-1 mb-1 hover:text-cyan-300 transition-colors">{stay.name}</button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div>
                      <span className="text-sm font-black text-white font-mono block">
                        {stay.priceDisplay}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">Starting price / night</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setSelectedStay(stay)} className="rounded-lg border border-white/15 px-3 py-2 text-[11px] font-semibold text-white hover:border-cyan-400/50 hover:text-cyan-300 transition-colors">View</button>
                      <AddToTripButton item={toBookable(stay)} variant="primary" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedStay && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedStay(null); }}>
            <div role="dialog" aria-modal="true" aria-labelledby="stay-detail-title" className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl">
              <button type="button" onClick={() => setSelectedStay(null)} aria-label="Close stay details" className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-white/15"><X size={18} /></button>
              <div className="relative h-56 sm:h-72">
                <img src={selectedStay.image} alt={selectedStay.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <span className="flex items-center gap-1 text-sm text-slate-200"><MapPin size={14} className="text-cyan-300" />{selectedStay.location}</span>
                  <h3 id="stay-detail-title" className="mt-1 text-2xl font-semibold text-white">{selectedStay.name}</h3>
                </div>
              </div>
              <div className="space-y-5 p-6">
                <p className="text-sm text-slate-300">{selectedStay.description}</p>
                <div className="flex flex-wrap gap-2">{selectedStay.amenities.map((amenity) => <span key={amenity} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">{amenity}</span>)}</div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <div><span className="block text-lg font-semibold text-white">{selectedStay.priceDisplay}</span><span className="text-xs text-slate-400">Starting price / night</span></div>
                  <AddToTripButton item={toBookable(selectedStay)} variant="primary" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
