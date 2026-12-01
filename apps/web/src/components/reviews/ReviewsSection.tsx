'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { TRAVELER_REVIEWS, getReviewSummary } from '@/data/travelerReviews';
import { ReviewCard } from './ReviewCard';

export function ReviewsSection() {
  const mobileRailRef = useRef<HTMLDivElement | null>(null);

  const featuredReview =
    TRAVELER_REVIEWS.find((item) => item.featured) ?? TRAVELER_REVIEWS[0];
  const supportingReviews = TRAVELER_REVIEWS.filter(
    (item) => item.id !== featuredReview?.id
  ).slice(0, 4);

  const { averageRating, count } = getReviewSummary(TRAVELER_REVIEWS);

  const scrollMobileRail = (deltaPx: number) => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({
      left: deltaPx,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  if (!featuredReview) return null;

  return (
    <section
      className="section overflow-x-clip"
      id="reviews"
      aria-labelledby="reviews-heading"
    >
      <div className="container">
        {/* Editorial Header + Data-Driven Rating Summary + Trip Builder Bridge */}
        <div className="section__header reveal reveal--visible !mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="inline-flex flex-wrap items-center gap-2.5 mb-3 px-3 py-1.5 rounded-full bg-[#071B3A]/75 border border-white/10">
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={12}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#F8FAFC] tabular-nums">
                  {averageRating} / 5
                </span>
                <span className="text-white/25" aria-hidden="true">
                  •
                </span>
                <span className="text-xs text-[#94A3B8]">
                  {count} sample traveler stories across India
                </span>
              </div>

              <h2 id="reviews-heading" className="section__title">
                Real Trips.
                <br />
                Real Stories.
              </h2>

              <p className="section__subtitle mt-2">
                How travelers paired stays, adventures, and local trails into one seamless journey.
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-4 shrink-0">
              <Link
                href="/trip-builder"
                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#071B3A]/80 border border-[#00AEEF]/35 hover:bg-[#00AEEF]/15 hover:border-[#00AEEF] text-xs font-semibold uppercase tracking-[0.1em] text-[#38BDF8] hover:text-[#F8FAFC] transition-all"
              >
                <span>Build your own trip</span>
                <ArrowRight
                  size={14}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              {/* Mobile-only manual arrows for the swipeable story rail */}
              <div
                className="flex md:hidden items-center gap-2"
                role="group"
                aria-label="Browse traveler stories"
              >
                <button
                  type="button"
                  onClick={() => scrollMobileRail(-310)}
                  aria-label="Previous story"
                  className="w-9 h-9 rounded-full border border-white/15 bg-[#071B3A]/70 text-[#CBD5E1] hover:text-[#F8FAFC] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollMobileRail(310)}
                  aria-label="Next story"
                  className="w-9 h-9 rounded-full border border-white/15 bg-[#071B3A]/70 text-[#CBD5E1] hover:text-[#F8FAFC] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
                >
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop & Tablet Editorial Bento: 1 Dominant Featured Story + 4 Supporting Stories */}
        <div className="hidden md:grid md:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          <div className="md:col-span-5 flex">
            <ReviewCard
              review={featuredReview}
              variant="featured"
              className="w-full"
            />
          </div>

          <div className="md:col-span-7 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {supportingReviews.map((review) => (
              <ReviewCard key={review.id} review={review} variant="compact" />
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Swipeable Story Rail: 1 Readable Card + Partial Next Card */}
      <div
        ref={mobileRailRef}
        className="md:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-pl-4 px-4 pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        style={{ WebkitOverflowScrolling: 'touch' }}
        role="region"
        aria-label="Traveler stories"
      >
        {TRAVELER_REVIEWS.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            variant="compact"
            className="shrink-0 snap-start w-[84vw] max-w-[330px]"
          />
        ))}
      </div>
    </section>
  );
}
