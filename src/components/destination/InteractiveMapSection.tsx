'use client';

import React, { useState } from 'react';
import { MapPin, Navigation, Star, Plus, Check, Compass, Layers } from 'lucide-react';
import { MapMarkerItem } from '@/lib/destinationProfiles';
import { useTripCart } from '@/context/TripCartContext';
import { BookableItem } from '@/lib/tripCartTypes';

interface InteractiveMapSectionProps {
  cityName: string;
  markers?: MapMarkerItem[];
}

const DEFAULT_MARKERS: MapMarkerItem[] = [
  {
    id: 'map-1',
    name: 'Shivpuri Whitewater Rafting Launch',
    type: 'adventure',
    categoryLabel: 'Adventure 🌊',
    latRatio: 28,
    lngRatio: 35,
    rating: 4.9,
    price: '₹1,499',
    distance: '16 km upstream',
    image: 'https://images.unsplash.com/photo-1530866495561-508c9777148f?w=600&q=75',
    shortDesc: 'Grade III & IV rapids starting point down the turquoise Ganga.'
  },
  {
    id: 'map-2',
    name: 'Mohanchatti Fixed Bungee Platform',
    type: 'adventure',
    categoryLabel: 'Adrenaline 🧗',
    latRatio: 20,
    lngRatio: 75,
    rating: 4.9,
    price: '₹3,700',
    distance: '24 km deep valley',
    image: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=600&q=75',
    shortDesc: '83m cantilever drop above the rocky Hyul riverbed.'
  },
  {
    id: 'map-3',
    name: 'Riverside Luxury Retreat & Glass Spa',
    type: 'stay',
    categoryLabel: 'Boutique Stay 🏨',
    latRatio: 52,
    lngRatio: 42,
    rating: 4.8,
    price: '₹6,499 / night',
    distance: 'Tapovan hillside',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=75',
    shortDesc: 'Infinity pool and balcony views directly over the turquoise river bend.'
  },
  {
    id: 'map-4',
    name: 'Camp Ganga Valley Stargazer Domes',
    type: 'stay',
    categoryLabel: 'Riverside Camp 🏕️',
    latRatio: 38,
    lngRatio: 22,
    rating: 4.6,
    price: '₹2,200 / night',
    distance: 'Shivpuri riverbank',
    image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=600&q=75',
    shortDesc: 'Glamping domes under starry mountain skies with acoustic bonfires.'
  },
  {
    id: 'map-5',
    name: 'The Beatles Ashram (Chaurasi Kutia)',
    type: 'must_visit',
    categoryLabel: 'Must Visit 📍',
    latRatio: 65,
    lngRatio: 68,
    rating: 4.8,
    price: '₹150 entry',
    distance: 'Rajaji Tiger Reserve',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=75',
    shortDesc: '84 stone meditation caves covered with graffiti art in dense jungle.'
  },
  {
    id: 'map-6',
    name: 'Triveni Ghat Evening Maha Aarti',
    type: 'must_visit',
    categoryLabel: 'Sacred 🪔',
    latRatio: 80,
    lngRatio: 48,
    rating: 4.9,
    price: 'Free',
    distance: 'Rishikesh Town',
    image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=600&q=75',
    shortDesc: 'Daily sunset fire ritual with rhythmic Vedic chanting and floating lamps.'
  },
  {
    id: 'map-7',
    name: 'Little Buddha Treehouse Cafe',
    type: 'food',
    categoryLabel: 'Cafe 🥗',
    latRatio: 56,
    lngRatio: 48,
    rating: 4.8,
    price: '₹400 for two',
    distance: 'Laxman Jhula',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=75',
    shortDesc: 'Floor seating over the river serving fresh pizzas, shakes, and herbal tea.'
  }
];

export default function InteractiveMapSection({ cityName, markers = DEFAULT_MARKERS }: InteractiveMapSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'adventure' | 'stay' | 'must_visit' | 'food'>('all');
  const [selectedMarker, setSelectedMarker] = useState<MapMarkerItem | null>(markers[0] || null);
  const { addToTrip } = useTripCart();

  const filteredMarkers = markers.filter(m => activeCategory === 'all' || m.type === activeCategory);

  const getMarkerColor = (type: string) => {
    switch (type) {
      case 'adventure':
        return 'bg-red-500 border-red-300 text-white shadow-red-500/50';
      case 'stay':
        return 'bg-blue-500 border-blue-300 text-white shadow-blue-500/50';
      case 'must_visit':
        return 'bg-emerald-500 border-emerald-300 text-white shadow-emerald-500/50';
      case 'food':
        return 'bg-amber-500 border-amber-300 text-white shadow-amber-500/50';
      default:
        return 'bg-sky-500 border-sky-300 text-white shadow-sky-500/50';
    }
  };

  const handleAddMarkerToTrip = (m: MapMarkerItem) => {
    const numericPrice = parseInt(m.price.replace(/[^0-9]/g, '')) || 1999;
    const item: BookableItem = {
      id: `map-${m.id}`,
      type: m.type === 'stay' ? 'stay' : 'activity',
      city: cityName,
      title: m.name,
      image: m.image,
      price: numericPrice,
      priceUnit: m.type === 'stay' ? 'per night' : 'per person',
      duration: 'Standard',
      maxGuests: 4,
      description: m.shortDesc
    };
    addToTrip(item);
  };

  return (
    <section id="map" className="py-20 bg-[#040812] relative border-b border-white/5 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-950/70 border border-sky-500/30 text-sky-300 text-xs font-bold tracking-wider uppercase mb-3">
              <Navigation size={13} className="text-sky-400" />
              <span>Spatial Discovery</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
              Explore {cityName} On The Map
            </h2>
            <div className="w-12 h-1 bg-sky-500 rounded-full my-3" />
            <p className="text-slate-400 text-base max-w-xl leading-relaxed">
              Find where the action is: high rapids upstream, tranquil mountain retreats, sacred ghats, and riverside cafes.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all border ${
                activeCategory === 'all'
                  ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                  : 'bg-slate-900 text-slate-400 border-white/10 hover:border-white/20'
              }`}
            >
              All Pins ({markers.length})
            </button>
            <button
              onClick={() => setActiveCategory('adventure')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all border flex items-center gap-1.5 ${
                activeCategory === 'adventure'
                  ? 'bg-red-500 text-white border-red-400 shadow-lg shadow-red-500/20'
                  : 'bg-slate-900 text-slate-400 border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-400" />
              Adventures
            </button>
            <button
              onClick={() => setActiveCategory('stay')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all border flex items-center gap-1.5 ${
                activeCategory === 'stay'
                  ? 'bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-500/20'
                  : 'bg-slate-900 text-slate-400 border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Stays
            </button>
            <button
              onClick={() => setActiveCategory('must_visit')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all border flex items-center gap-1.5 ${
                activeCategory === 'must_visit'
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Must Visit
            </button>
            <button
              onClick={() => setActiveCategory('food')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all border flex items-center gap-1.5 ${
                activeCategory === 'food'
                  ? 'bg-amber-500 text-white border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Food
            </button>
          </div>
        </div>

        {/* Map Canvas with Stylized Relief Background */}
        <div className="relative w-full h-[540px] md:h-[620px] rounded-3xl overflow-hidden border border-white/10 bg-[#091122] shadow-2xl">
          {/* Stylized River Vector Background */}
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 1000 600" preserveAspectRatio="none">
              {/* Ganges River Path */}
              <path
                d="M 120 0 C 180 150, 400 200, 480 320 C 560 440, 430 520, 520 600"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="42"
                strokeLinecap="round"
                opacity="0.45"
              />
              <path
                d="M 120 0 C 180 150, 400 200, 480 320 C 560 440, 430 520, 520 600"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="16"
                strokeLinecap="round"
                opacity="0.8"
              />
              {/* Contour lines */}
              <path d="M 0 100 Q 300 120 600 50 T 1000 120" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
              <path d="M 0 350 Q 350 400 700 280 T 1000 420" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
              <path d="M 0 500 Q 400 480 800 550 T 1000 500" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
            </svg>
          </div>

          {/* Grid overlay */}
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none" 
            style={{ 
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0)',
              backgroundSize: '36px 36px' 
            }}
          />

          {/* Map Compass HUD */}
          <div className="absolute top-6 left-6 z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs font-mono text-slate-300">
            <Compass size={14} className="text-sky-400 animate-spin-slow" />
            <span>RISHIKESH GPS 30.0869° N, 78.2676° E</span>
          </div>

          {/* Interactive Pins */}
          {filteredMarkers.map((marker) => {
            const isSelected = selectedMarker?.id === marker.id;
            return (
              <div
                key={marker.id}
                onClick={() => setSelectedMarker(marker)}
                style={{ top: `${marker.latRatio}%`, left: `${marker.lngRatio}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
              >
                {/* Pin indicator */}
                <div className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 shadow-lg transition-transform duration-300 ${getMarkerColor(marker.type)} ${
                  isSelected ? 'scale-125 ring-4 ring-white/30 z-30' : 'hover:scale-115'
                }`}>
                  <MapPin size={18} />
                  {isSelected && (
                    <span className="absolute -inset-1 rounded-full border-2 border-white animate-ping pointer-events-none" />
                  )}
                </div>

                {/* Floating Pin Label */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white whitespace-nowrap shadow-md pointer-events-none">
                  {marker.name}
                </div>
              </div>
            );
          })}

          {/* Selected Pin Floating Card */}
          {selectedMarker && (
            <div className="absolute bottom-6 right-6 z-30 w-80 sm:w-96 rounded-2xl overflow-hidden bg-slate-950/95 border border-sky-500/40 shadow-2xl backdrop-blur-xl animate-fade-in">
              <div className="relative h-36 w-full overflow-hidden">
                <img
                  src={selectedMarker.image}
                  alt={selectedMarker.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-black/75 text-sky-300 border border-sky-500/30">
                  {selectedMarker.categoryLabel}
                </span>

                <span className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-black/75 text-white">
                  <Star size={11} className="text-amber-400 fill-amber-400" />
                  {selectedMarker.rating}
                </span>

                <div className="absolute bottom-2 left-3 right-3">
                  <h4 className="text-base font-bold text-white line-clamp-1">
                    {selectedMarker.name}
                  </h4>
                </div>
              </div>

              <div className="p-4">
                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {selectedMarker.shortDesc}
                </p>
                
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Price</span>
                    <span className="font-mono font-bold text-sm text-white">{selectedMarker.price}</span>
                  </div>

                  <button
                    onClick={() => handleAddMarkerToTrip(selectedMarker)}
                    className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs tracking-wide flex items-center gap-1.5 transition-colors shadow-md"
                  >
                    <Plus size={13} />
                    <span>Add to Trip</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
