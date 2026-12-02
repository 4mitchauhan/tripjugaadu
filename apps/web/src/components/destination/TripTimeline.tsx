'use client';

import React from 'react';
import { Clock, Plus, ArrowRight, Sparkles, Check } from 'lucide-react';
import { TimelineSlot } from '@/lib/destinationProfiles';
import { useTripCart } from '@/context/TripCartContext';
import { BookableItem } from '@/lib/tripCartTypes';

interface TripTimelineProps {
  cityName: string;
  slots?: TimelineSlot[];
}

const DEFAULT_SLOTS: TimelineSlot[] = [
  {
    time: '07:00 AM',
    title: 'Ganga Sunrise Yoga',
    subtitle: 'Tapovan Ghats',
    icon: '🧘',
    tag: 'Mindfulness',
    highlightImage: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&q=80',
    description: 'Pranayama & morning meditation'
  },
  {
    time: '10:00 AM',
    title: 'Shivpuri Grade IV Rafting',
    subtitle: 'White Water Rapids',
    icon: '🌊',
    tag: 'Adrenaline',
    highlightImage: 'https://images.unsplash.com/photo-1530866495561-508c9777148f?w=800&q=80',
    description: '16km rapids & cliff jumps'
  },
  {
    time: '02:00 PM',
    title: 'Riverside Treehouse Cafe',
    subtitle: 'Little Buddha Cafe',
    icon: '🥗',
    tag: 'Culinary Break',
    highlightImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    description: 'Wood-fired pizzas & herb chai'
  },
  {
    time: '05:00 PM',
    title: 'Jhula Sunset Walk',
    subtitle: 'Suspension Bridges',
    icon: '🌅',
    tag: 'Golden Hour',
    highlightImage: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
    description: 'Ashram bazaars & river views'
  },
  {
    time: '07:00 PM',
    title: 'Triveni Maha Aarti',
    subtitle: 'Sacred Fire Ritual',
    icon: '🔥',
    tag: 'Sacred Ritual',
    highlightImage: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
    description: 'Conch horns & brass flame lamps'
  }
];

export default function TripTimeline({ cityName, slots = DEFAULT_SLOTS }: TripTimelineProps) {
  const { addToTrip } = useTripCart();

  const handleBuildThisDay = () => {
    const dayItem: BookableItem = {
      id: `${cityName.toLowerCase()}-full-day-itinerary`,
      type: 'activity',
      city: cityName,
      title: `${cityName} Curated Perfect Day (5 Experiences)`,
      image: slots[0]?.highlightImage || 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
      price: 3499,
      priceUnit: 'per person',
      duration: 'Full Day (07:00 AM – 08:30 PM)',
      maxGuests: 6,
      description: 'Morning Ganga yoga, 16km Shivpuri rafting, cafe table, and VIP seating at Triveni Maha Aarti.'
    };

    addToTrip(dayItem);
  };

  return (
    <section id="timeline" className="py-20 bg-[#060B14] relative border-b border-white/5 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-950/70 border border-sky-500/30 text-sky-300 text-xs font-bold tracking-wider uppercase mb-3">
              <Sparkles size={13} className="text-sky-400" />
              <span>Visual Day Flow</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
              Your {cityName} Day
            </h2>
            <div className="w-16 h-1 bg-sky-500 rounded-full my-3" />
            <p className="text-slate-400 text-base max-w-xl leading-relaxed">
              Step-by-step visual schedule from morning mist to sunset fire rituals.
            </p>
          </div>

          <button
            onClick={handleBuildThisDay}
            className="self-start md:self-end px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-sky-500/25 flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus size={16} />
            <span>Add All 5 To Trip (₹3,499)</span>
          </button>
        </div>

        {/* 5-Step Visual Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {slots.map((slot, index) => (
            <div
              key={index}
              className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-white/10 hover:border-sky-500/50 shadow-xl transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between min-h-[300px] sm:min-h-[340px] lg:min-h-[360px]"
            >
              {/* Background Photo */}
              <div className="absolute inset-0 z-0">
                <img
                  src={slot.highlightImage || 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80'}
                  alt={slot.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/80 pointer-events-none" />
              </div>

              {/* Top Step Number & Time Badge */}
              <div className="relative z-10 p-4 flex items-center justify-between">
                <span className="font-mono text-xs font-black text-sky-400 px-2 py-0.5 rounded-md bg-black/60 border border-sky-500/30">
                  STEP 0{index + 1}
                </span>

                <span className="font-mono text-[11px] font-bold text-white px-2.5 py-0.5 rounded-md bg-sky-500/80 backdrop-blur-md shadow-md">
                  {slot.time}
                </span>
              </div>

              {/* Bottom Visual Content */}
              <div className="relative z-10 p-5 flex flex-col justify-end">
                <div className="flex items-center gap-1.5 text-xs text-sky-300 font-semibold mb-1">
                  <span>{slot.icon}</span>
                  <span className="uppercase tracking-wider text-[10px]">{slot.tag}</span>
                </div>

                <h3 className="font-display font-black text-xl uppercase tracking-tight text-white leading-tight mb-2 drop-shadow">
                  {slot.title}
                </h3>

                <p className="text-[11px] text-slate-300 font-medium">
                  {slot.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
