'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, Star } from 'lucide-react';
import { TravelerReview } from '@/data/travelerReviews';

export interface ReviewCardProps {
  review: TravelerReview;
  variant?: 'featured' | 'compact';
  className?: string;
}

export function ReviewCard({
  review,
  variant = 'compact',
  className = '',
}: ReviewCardProps) {
  const isFeatured = variant === 'featured';

  return (
    <Link
      href={`/destination/${review.destinationId}`}
      className={`group flex flex-col justify-between rounded-[var(--radius-xl)] border border-white/10 hover:border-[#00AEEF]/40 transition-all duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        isFeatured
          ? 'bg-gradient-to-b from-[#071B3A]/85 to-[#040E21]/90 p-7 md:p-8 shadow-[0_14px_34px_rgba(1,6,17,0.55)]'
          : 'bg-[#071B3A]/50 p-6 shadow-[0_8px_24px_rgba(1,6,17,0.4)] hover:bg-[#071B3A]/65'
      } ${className}`}
    >
      <div>
        {/* Rating Row + Honest Verification / Sample Status */}
        <div className="flex items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-2"
            aria-label={`Rated ${review.rating} out of 5 stars`}
          >
            <div className="flex items-center gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  size={isFeatured ? 15 : 13}
                  className={
                    idx < review.rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-white/20'
                  }
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#F8FAFC] tabular-nums">
              {review.rating.toFixed(1)}
            </span>
          </div>

          {review.verified ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14B8A6]">
              <CheckCircle2 size={12} aria-hidden="true" />
              <span>Verified Traveler</span>
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[#94A3B8] tabular-nums">
              {review.date}
            </span>
          )}
        </div>

        {/* Review Quote */}
        <blockquote
          className={`mt-5 text-[#F8FAFC] max-w-none ${
            isFeatured
              ? 'text-lg md:text-[21px] leading-[1.6] font-normal tracking-[-0.01em]'
              : 'text-[15px] leading-[1.65] text-[#E2E8F0]'
          }`}
        >
          “{review.review}”
        </blockquote>

        {/* Featured Trip Highlights */}
        {isFeatured && review.highlights && review.highlights.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {review.highlights.map((highlight) => (
              <span
                key={highlight}
                className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-[#CBD5E1]"
              >
                {highlight}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Traveler & Destination Discovery Bridge Footer */}
      <div className="mt-6 pt-4 border-t border-white/10 flex items-end justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className={`shrink-0 rounded-full bg-[#00AEEF]/12 border border-[#00AEEF]/30 text-[#38BDF8] font-semibold flex items-center justify-center ${
              isFeatured ? 'w-10 h-10 text-xs' : 'w-9 h-9 text-[11px]'
            }`}
          >
            {review.initials}
          </div>

          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#F8FAFC] truncate">
              {review.name}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94A3B8]">
              <span className="inline-flex items-center gap-1 text-[#CBD5E1]">
                <MapPin size={11} className="text-[#00AEEF] shrink-0" aria-hidden="true" />
                <span>{review.destination}</span>
              </span>
              <span aria-hidden="true">•</span>
              <span>
                {review.tripType} · {review.durationLabel}
              </span>
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] group-hover:text-[#F8FAFC] transition-colors shrink-0">
          <span className="hidden sm:inline">View Trip</span>
          <ArrowRight
            size={14}
            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
