'use client';

import React from 'react';
import { Star, CheckCircle, Quote, MessageSquare } from 'lucide-react';
import { DestinationReview } from '@/lib/destinationProfiles';

interface ReviewsSectionProps {
  cityName: string;
  reviews?: DestinationReview[];
}

const DEFAULT_REVIEWS: DestinationReview[] = [
  {
    id: 'rev-1',
    userName: 'Aarav Malhotra',
    userCity: 'Bengaluru',
    rating: 5,
    tripType: 'Group of Friends 🎒',
    date: 'October 2026',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
    comment: 'The Grade IV rafting through Golf Course rapid was insane! TripJugaadu booked our riverside camp in Shivpuri and connected our whole trip into one checkout. Unforgettable 3 days!'
  },
  {
    id: 'rev-2',
    userName: 'Meera Sengupta',
    userCity: 'Kolkata',
    rating: 5,
    tripType: 'Solo Traveler 🧘',
    date: 'November 2026',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&q=80',
    comment: 'Waking up to the sunrise meditation on Tapovan ghats and attending the Triveni Maha Aarti gave me goosebumps. Rishikesh has this raw spiritual frequency you cannot find anywhere else.'
  },
  {
    id: 'rev-3',
    userName: 'Kabir & Sanjana',
    userCity: 'Mumbai',
    rating: 5,
    tripType: 'Adventure Couple 🧗',
    date: 'September 2026',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
    comment: 'We did the 83-meter bungee jump at Mohanchatti followed by sunset at The Beatles Ashram. The itinerary flow suggested by TripJugaadu was completely seamless!'
  }
];

export default function ReviewsSection({ cityName, reviews = DEFAULT_REVIEWS }: ReviewsSectionProps) {
  const reviewList = reviews && reviews.length > 0 ? reviews : DEFAULT_REVIEWS;

  return (
    <section id="reviews" className="py-20 bg-[#060B14] relative border-b border-white/5 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 text-xs font-bold tracking-wider uppercase mb-3">
            <MessageSquare size={13} className="text-emerald-400" />
            <span>Verified Traveller Feedback</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-white mb-2">
            Stories From Real Travellers
          </h2>
          <div className="w-12 h-1 bg-emerald-500 rounded-full my-3" />
          <p className="text-slate-400 text-base leading-relaxed">
            Real stories, real adrenaline, and genuine spiritual awakenings in {cityName}.
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {reviewList.map((rev) => (
            <div
              key={rev.id}
              className="p-6 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-emerald-500/30 transition-all duration-300 flex flex-col justify-between shadow-xl"
            >
              <div>
                {/* Header with avatar & trip type */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={rev.avatar}
                      alt={rev.userName}
                      className="w-11 h-11 rounded-full object-cover border border-white/20"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        {rev.userName}
                        <CheckCircle size={13} className="text-emerald-400" />
                      </h4>
                      <p className="text-xs text-slate-400">{rev.userCity}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} size={13} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                </div>

                {/* Trip Type Badge */}
                <div className="mb-4">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-emerald-300 border border-emerald-500/20">
                    {rev.tripType}
                  </span>
                </div>

                {/* Review Text */}
                <p className="text-slate-300 text-sm leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
                <span>Verified TripJugaadu Booking</span>
                <span>{rev.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
