'use client';

import React, { useMemo } from 'react';
import { EXPERIENCES } from '@/lib/data';
import { EditorialRailSection } from '@/components/editorial-rail/EditorialRailSection';
import { EditorialRailCardItem } from '@/components/editorial-rail/EditorialRailCard';

const EXPERIENCE_META_MAP: Record<
  string,
  { category: string; immersion: string }
> = {
  'local-food': {
    category: 'CULINARY WALK',
    immersion: 'Street Food Crawl',
  },
  culture: {
    category: 'ROYAL HERITAGE',
    immersion: 'Artisan & Palace Walk',
  },
  nature: {
    category: 'TEA & HILLS',
    immersion: 'Estate Ridge Trek',
  },
  wellness: {
    category: 'GANGA WELLNESS',
    immersion: 'Sound & Yoga Retreat',
  },
  photography: {
    category: 'DARK SKY',
    immersion: 'Alpine Astro Trail',
  },
  'local-guides': {
    category: 'LOCAL FOLKLORE',
    immersion: 'Village Storytelling',
  },
};

export function ExperienceSection() {
  const cards: EditorialRailCardItem[] = useMemo(
    () =>
      EXPERIENCES.map((experience) => {
        const meta = EXPERIENCE_META_MAP[experience.id] ?? {
          category: 'CULTURAL TRAIL',
          immersion: 'Guided Immersion',
        };
        return {
          id: experience.id,
          href: `/experience/${experience.id}`,
          image: experience.image,
          title: experience.name,
          location: experience.location,
          categoryBadge: meta.category,
          topRightBadge: experience.duration,
          topRightKind: 'duration',
          metricLabel: 'Immersion',
          metricValue: meta.immersion,
          ctaLabel: 'Explore Experience',
        };
      }),
    []
  );

  return (
    <EditorialRailSection
      id="experiences"
      headingId="experiences-heading"
      titleLine1="Go Beyond"
      titleLine2="the Checklist"
      subtitle="Local food, culture, wellness, and hidden gems — the moments that make a trip unforgettable."
      viewAllHref="/experiences"
      viewAllLabel="Explore all experiences"
      prevAriaLabel="Previous experiences"
      nextAriaLabel="Next experiences"
      railAriaLabel="Curated experiences horizontal moving rail"
      cards={cards}
      withGradientBackground
      loopDurationSeconds={32}
    />
  );
}
