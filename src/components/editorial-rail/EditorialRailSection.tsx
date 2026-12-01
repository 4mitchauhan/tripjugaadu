'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EditorialRailCardItem } from './EditorialRailCard';
import { MovingCardRail, MovingCardRailHandle } from './MovingCardRail';

export interface EditorialRailSectionProps {
  id: string;
  headingId: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  viewAllHref: string;
  viewAllLabel: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  railAriaLabel: string;
  cards: EditorialRailCardItem[];
  withGradientBackground?: boolean;
  loopDurationSeconds?: number;
}

export function EditorialRailSection({
  id,
  headingId,
  titleLine1,
  titleLine2,
  subtitle,
  viewAllHref,
  viewAllLabel,
  prevAriaLabel,
  nextAriaLabel,
  railAriaLabel,
  cards,
  withGradientBackground = false,
  loopDurationSeconds,
}: EditorialRailSectionProps) {
  const railRef = useRef<MovingCardRailHandle | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      railRef.current?.stepNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      railRef.current?.stepPrev();
    }
  };

  return (
    <section
      className="section overflow-x-clip"
      id={id}
      aria-labelledby={headingId}
      onKeyDown={handleKeyDown}
      style={
        withGradientBackground
          ? {
              background:
                'linear-gradient(to bottom, var(--bg-primary), var(--bg-secondary), var(--bg-primary))',
            }
          : undefined
      }
    >
      <div className="container">
        <div className="section__header reveal reveal--visible !mb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <h2 id={headingId} className="section__title">
                {titleLine1}
                <br />
                {titleLine2}
              </h2>

              <p className="section__subtitle mt-2">{subtitle}</p>

              <Link
                href={viewAllHref}
                className="group mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#38BDF8] hover:text-[#F8FAFC] transition-colors"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div
              className="flex items-center gap-2.5 shrink-0"
              role="group"
              aria-label={`${titleLine1} ${titleLine2} controls`}
            >
              <button
                type="button"
                onClick={() => railRef.current?.stepPrev()}
                aria-label={prevAriaLabel}
                className="w-10 h-10 rounded-full border border-white/15 bg-[#071B3A]/70 hover:bg-[#00AEEF]/15 hover:border-[#00AEEF]/50 text-[#CBD5E1] hover:text-[#F8FAFC] flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
              >
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => railRef.current?.stepNext()}
                aria-label={nextAriaLabel}
                className="w-10 h-10 rounded-full border border-white/15 bg-[#071B3A]/70 hover:bg-[#00AEEF]/15 hover:border-[#00AEEF]/50 text-[#CBD5E1] hover:text-[#F8FAFC] flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
              >
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <MovingCardRail
        ref={railRef}
        items={cards}
        ariaLabel={railAriaLabel}
        loopDurationSeconds={loopDurationSeconds ?? Math.max(30, cards.length * 4.75)}
      />
    </section>
  );
}
