'use client';

import React, { useMemo } from 'react';
import { ADVENTURES } from '@/lib/data';
import { AdminActivity } from '@/lib/admin/types';
import { EditorialRailSection } from '@/components/editorial-rail/EditorialRailSection';
import { EditorialRailCardItem } from '@/components/editorial-rail/EditorialRailCard';

export function AdventureSection({ activities }: { activities?: AdminActivity[] }) {
  const cards: EditorialRailCardItem[] = useMemo(() => {
    if (activities && activities.length > 0) {
      return activities.map((activity) => ({
        id: activity.id,
        href: `/adventure/${activity.id}`,
        image: activity.image || '/images/adventures/rafting.jpg',
        title: activity.name,
        location: activity.destination,
        categoryBadge: (activity.difficulty || activity.category).toUpperCase(),
        topRightBadge: activity.duration,
        topRightKind: 'duration' as const,
        metricLabel: 'From',
        metricValue: `₹${activity.price.toLocaleString('en-IN')}`,
        metricSuffix: '/ person',
        ctaLabel: 'Explore Adventure',
      }));
    }
    return ADVENTURES.map((adventure) => ({
      id: adventure.id,
      href: `/adventure/${adventure.id}`,
      image: adventure.image,
      title: adventure.name,
      location: adventure.location,
      categoryBadge: adventure.difficulty.toUpperCase(),
      topRightBadge: adventure.duration,
      topRightKind: 'duration' as const,
      metricLabel: 'From',
      metricValue: adventure.price,
      metricSuffix: '/ person',
      ctaLabel: 'Explore Adventure',
    }));
  }, [activities]);

  return (
    <EditorialRailSection
      id="adventures"
      headingId="adventures-heading"
      titleLine1="Chase the"
      titleLine2="Unexpected"
      subtitle="From raging rapids to soaring skies — push your limits with India's most thrilling adventures."
      viewAllHref="/adventures"
      viewAllLabel="Explore all adventures"
      prevAriaLabel="Previous adventures"
      nextAriaLabel="Next adventures"
      railAriaLabel="Curated adventures horizontal moving rail"
      cards={cards}
      withGradientBackground
      loopDurationSeconds={35}
    />
  );
}
