'use client';

import React from 'react';
import { Utensils, Star, MapPin, Heart } from 'lucide-react';
import { FoodSpot } from '@/lib/destinationProfiles';

interface FoodSectionProps {
  cityName: string;
  spots?: FoodSpot[];
}

const DEFAULT_FOOD_SPOTS: FoodSpot[] = [
  {
    id: 'food-1',
    name: 'Little Buddha Cafe',
    cuisine: 'Riverside Treehouse & Continental',
    priceRange: '₹₹ (₹400 for two)',
    rating: 4.8,
    location: 'Laxman Jhula road, Tapovan',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    mustTry: 'Wood-fired Pizza & Herbal Masala Chai',
    description: 'A leafy multi-level treehouse cafe with floor seating directly overlooking river rafters on the Ganges.'
  },
  {
    id: 'food-2',
    name: 'The 60’s Beatles Cafe',
    cuisine: 'Vegan & Organic Bakery',
    priceRange: '₹₹ (₹500 for two)',
    rating: 4.7,
    location: 'Paonta Sahib Road, Tapovan',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
    mustTry: 'Banoffee Pie & Cold Brew Shake',
    description: 'Vinyl records, Beatles memorabilia on brick walls, and breezy balcony tables facing the Shivalik foothills.'
  },
  {
    id: 'food-3',
    name: 'Chotiwala Heritage Restaurant',
    cuisine: 'Authentic 1958 Pure Vegetarian',
    priceRange: '₹ (₹300 for two)',
    rating: 4.6,
    location: 'Swarg Ashram, Ram Jhula',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
    mustTry: 'Special Royal Thali & Gulab Jamun',
    description: 'Iconic institution since 1958 where the famous painted "Chotiwala" sits outside greeting pilgrims and foodies.'
  },
  {
    id: 'food-4',
    name: 'Pahadi Rasoi & Garhwali Dhaba',
    cuisine: 'Authentic Mountain Cuisine',
    priceRange: '₹ (₹250 for two)',
    rating: 4.9,
    location: 'Near Geeta Bhawan, Rishikesh',
    image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=800&q=80',
    mustTry: 'Kafli, Chainsoo & Mandua Roti',
    description: 'Slow-cooked mountain lentils in iron vessels, wood-smoke aroma, and wild Himalayan herb seasonings.'
  }
];

export default function FoodSection({ cityName, spots = DEFAULT_FOOD_SPOTS }: FoodSectionProps) {
  const foodList = spots && spots.length > 0 ? spots : DEFAULT_FOOD_SPOTS;

  return (
    <section id="food" className="py-20 bg-[#080E1C] relative border-b border-white/5 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-wider uppercase mb-3">
            <Utensils size={13} className="text-amber-400" />
            <span>Culinary Hotspots</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Come Hungry. Leave Happy.
          </h2>
          <div className="w-12 h-1 bg-amber-500 rounded-full my-3" />
          <p className="text-slate-400 text-base leading-relaxed">
            From breezy treehouse bakeries overlooking white water rapids to traditional mountain thalis in {cityName}.
          </p>
        </div>

        {/* Food Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {foodList.map((spot) => (
            <div
              key={spot.id}
              className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-amber-500/40 shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={spot.image}
                  alt={spot.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                <div className="absolute top-3 left-3">
                  <span className="px-2 py-0.5 rounded bg-black/75 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-amber-500/30">
                    {spot.priceRange}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/75 backdrop-blur-md text-[11px] font-bold text-white">
                    <Star size={11} className="text-amber-400 fill-amber-400" />
                    {spot.rating}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between bg-slate-950">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                    {spot.name}
                  </h3>
                  <p className="text-xs text-sky-400 font-medium flex items-center gap-1 mt-1">
                    <MapPin size={11} />
                    {spot.location}
                  </p>
                  <div className="mt-2.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Cuisine Style
                    </span>
                    <span className="text-xs text-slate-200 font-medium">
                      {spot.cuisine}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10">
                  <span className="text-[10px] uppercase font-bold text-amber-400 block tracking-wider">
                    ⭐ Must Try Dish:
                  </span>
                  <p className="text-xs font-semibold text-amber-200 mt-0.5">
                    {spot.mustTry}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
