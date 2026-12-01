'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Star } from 'lucide-react';

export interface EditorialRailCardItem {
  id: string;
  href: string;
  image: string;
  title: string;
  location: string;
  categoryBadge: string;
  topRightBadge: string;
  topRightKind: 'rating' | 'duration';
  metricLabel: string;
  metricValue: string;
  metricSuffix?: string;
  ctaLabel: string;
}

export interface EditorialRailCardProps {
  item: EditorialRailCardItem;
  suppressClickRef?: React.RefObject<boolean>;
  isSnapItem?: boolean;
}

export function EditorialRailCard({
  item,
  suppressClickRef,
  isSnapItem = false,
}: EditorialRailCardProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (suppressClickRef?.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <Link
      href={item.href}
      draggable={false}
      onClick={handleClick}
      className={`group relative flex flex-col shrink-0 w-[78vw] min-[375px]:w-[292px] sm:w-[324px] lg:w-[348px] overflow-hidden rounded-[var(--radius-xl)] bg-[#071B3A]/55 border border-white/10 hover:border-[#00AEEF]/40 shadow-[0_10px_28px_rgba(1,6,17,0.45)] hover:shadow-[0_18px_38px_rgba(0,0,0,0.6)] transition-all duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF] select-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        isSnapItem ? 'snap-start' : ''
      }`}
    >
      {/* Level 1: Large Visual Hero (~63% of card height) */}
      <div className="relative w-full h-[252px] min-[375px]:h-[268px] lg:h-[288px] overflow-hidden bg-[#040E21] shrink-0">
        <img
          src={item.image}
          alt={`${item.title} in ${item.location}`}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />

        {/* Subtle gradient overlay only for badge legibility */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#010611]/35 via-transparent to-[#010611]/55"
          aria-hidden="true"
        />

        {/* Top-left Category Badge & Top-right Meta Pill */}
        <div className="pointer-events-none absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-[var(--radius-md)] bg-[#010611]/65 backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-[0.11em] text-[#F8FAFC] leading-none">
            {item.categoryBadge}
          </span>

          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#010611]/65 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#F8FAFC] leading-none tabular-nums"
            aria-label={
              item.topRightKind === 'rating'
                ? `Rated ${item.topRightBadge} out of 5`
                : `Duration ${item.topRightBadge}`
            }
          >
            {item.topRightKind === 'rating' ? (
              <Star size={11} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            ) : (
              <Clock size={11} className="text-[#38BDF8]" aria-hidden="true" />
            )}
            <span>{item.topRightBadge}</span>
          </span>
        </div>
      </div>

      {/* Lower Information Panel */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Level 2: Title */}
          <h3
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-[17px] font-semibold leading-snug text-[#F8FAFC] normal-case tracking-[-0.015em] line-clamp-2 min-h-[2.85rem] group-hover:text-[#38BDF8] transition-colors"
          >
            {item.title}
          </h3>

          {/* Level 3: Location */}
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#94A3B8] max-w-none truncate">
            <MapPin size={13} className="text-[#00AEEF]/85 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.location}</span>
          </p>
        </div>

        {/* Level 5 & 6: Metric + Explore CTA */}
        <div className="pt-3.5 border-t border-white/10 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#94A3B8] block leading-none mb-1">
              {item.metricLabel}
            </span>
            <span className="text-[15px] font-semibold text-[#F8FAFC] tabular-nums leading-none block truncate">
              {item.metricValue}
              {item.metricSuffix && (
                <span className="text-xs font-normal text-[#94A3B8]">
                  {' '}
                  {item.metricSuffix}
                </span>
              )}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] group-hover:text-[#F8FAFC] transition-colors shrink-0">
            <span>{item.ctaLabel}</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
