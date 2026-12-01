'use client';

import React from 'react';
import { Calendar, Plus, Clock, ArrowRight, Sparkles, Check } from 'lucide-react';
import { TimelineSlot } from '@/lib/destinationProfiles';
import { useTripCart } from '@/context/TripCartContext';
import { BookableItem } from '@/lib/tripCartTypes';

interface DayPlannerProps {
  cityName: string;
  slots?: TimelineSlot[];
}

const DEFAULT_SLOTS: TimelineSlot[] = [
  {
    time: '08:00 AM',
    title: 'Sunrise Riverfront Yoga',
    subtitle: 'Tapovan Ghats',
    icon: '🌅',
    tag: 'Sunrise Ritual',
    highlightImage: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&q=80',
    description: 'Breathe with mountain yogis as dawn hits the emerald rapids.',
  },
  {
    time: '10:30 AM',
    title: 'Shivpuri Grade IV Rafting',
    subtitle: 'Whitewater Canyon',
    icon: '🌊',
    tag: 'Adrenaline Rush',
    highlightImage: 'https://images.unsplash.com/photo-1530866495561-508c9777148f?w=800&q=80',
    description: '16 km roller-coaster rapids with cliff jumps and river surfing.',
  },
  {
    time: '01:30 PM',
    title: 'Treehouse Organic Lunch',
    subtitle: 'Little Buddha Cafe',
    icon: '🍛',
    tag: 'Mountain Food',
    highlightImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    description: 'Wood-fired sourdough pizza, fresh kombucha, and river views.',
  },
  {
    time: '04:00 PM',
    title: 'Neer Garh Waterfall Hike',
    subtitle: 'Limestone Canyon',
    icon: '🏞',
    tag: 'Secret Falls',
    highlightImage: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
    description: 'Hike through jungle limestone trails to fresh swimming pools.',
  },
  {
    time: '07:30 PM',
    title: 'Riverside Camp Bonfire',
    subtitle: 'Deep Canyon Sands',
    icon: '🔥',
    tag: 'Night Stargazing',
    highlightImage: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80',
    description: 'Acoustic jams, crackling hearths, and Milky Way views.',
  },
];

export default function DayPlanner({ cityName, slots = DEFAULT_SLOTS }: DayPlannerProps) {
  const { addToTrip } = useTripCart();

  const handleBuildThisDay = () => {
    const dayItem: BookableItem = {
      id: `${cityName.toLowerCase()}-curated-full-day`,
      type: 'activity',
      city: cityName,
      title: `${cityName} Curated Perfect Day Pass (5 Experiences)`,
      image: slots[0]?.highlightImage || 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
      price: 3499,
      priceUnit: 'per person',
      duration: 'Full Day (08:00 AM – 09:30 PM)',
      maxGuests: 6,
      description: 'Connected 5-experience day pass: morning yoga, 16km rafting, treehouse lunch, waterfall hike, and riverside camp bonfire.',
    };

    addToTrip(dayItem);
  };

  return (
    <section id="timeline" className="scroll-mt-24 py-16 sm:py-24 bg-[#030612] text-white relative border-b border-white/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        {/* Header with 1-Click Day Pass CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wider uppercase mb-2">
              <Calendar size={13} className="text-cyan-400" />
              <span>Day plan</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white mb-2">
              Plan Your Day in {cityName}
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl">
              Connected day flow — zero guesswork, perfectly timed from dawn to campfire.
            </p>
          </div>

          <button
            type="button"
            onClick={handleBuildThisDay}
            className="self-start md:self-end px-7 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Add This Day to My Trip</span>
          </button>
        </div>

        {/* ── 5-STEP HORIZONTAL CONNECTED TIMELINE ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 relative">
          {slots.map((slot, index) => (
            <div
              key={index}
              className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-white/10 hover:border-cyan-400/50 shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between h-[360px]"
            >
              {/* Background Photo */}
              <div className="absolute inset-0 z-0">
                <img
                  src={slot.highlightImage || 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80'}
                  alt={slot.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/75 pointer-events-none" />
              </div>

              {/* Top Timing Badge */}
              <div className="relative z-10 p-4 flex items-center justify-between">
                <span className="font-mono text-xs font-black text-cyan-400 px-2.5 py-0.5 rounded-md bg-black/80 border border-cyan-400/30">
                  {slot.time}
                </span>

                <span className="text-xl p-1.5 rounded-xl bg-black/60 backdrop-blur-md">
                  {slot.icon}
                </span>
              </div>

              {/* Bottom Card Content */}
              <div className="relative z-10 p-5 flex flex-col justify-end">
                <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-300 block mb-1">
                  {slot.tag}
                </span>

                <h3 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-white leading-tight mb-2 group-hover:text-cyan-200 transition-colors">
                  {slot.title}
                </h3>

                <p className="text-xs text-slate-300 font-medium line-clamp-2">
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
