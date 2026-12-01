'use client';

import React, { useMemo } from 'react';
import { STAYS } from '@/lib/data';
import { AdminHotel } from '@/lib/admin/types';
import { EditorialRailSection } from '@/components/editorial-rail/EditorialRailSection';
import { EditorialRailCardItem } from '@/components/editorial-rail/EditorialRailCard';
import { formatStayRate, getStayEditorialMeta } from './stayEditorialMeta';

export function StaySection({ stays }: { stays?: AdminHotel[] }) {
  const cards: EditorialRailCardItem[] = useMemo(() => {
    if (stays && stays.length > 0) {
      return stays.map((stay) => ({
        id: stay.id,
        href: `/stay/${stay.id}`,
        image: stay.image || '/images/stays/spiti-lodge.jpg',
        title: stay.name,
        location: stay.location || stay.destination,
        categoryBadge: stay.propertyType.toUpperCase(),
        topRightBadge: String(stay.rating),
        topRightKind: 'rating' as const,
        metricLabel: 'From',
        metricValue: `₹${stay.pricePerNight.toLocaleString('en-IN')}`,
        metricSuffix: '/ night',
        ctaLabel: 'Explore Stay',
      }));
    }
    return STAYS.map((stay) => {
      const meta = getStayEditorialMeta(stay);
      return {
        id: stay.id,
        href: `/stay/${stay.id}`,
        image: stay.image,
        title: stay.name,
        location: stay.location,
        categoryBadge: meta.category.toUpperCase(),
        topRightBadge: String(stay.rating),
        topRightKind: 'rating' as const,
        metricLabel: 'From',
        metricValue: formatStayRate(stay),
        metricSuffix: '/ night',
        ctaLabel: 'Explore Stay',
      };
    });
  }, [stays]);

  return (
    <EditorialRailSection
      id="stays"
      headingId="stays-heading"
      titleLine1="Stay Somewhere"
      titleLine2="Worth Remembering"
      subtitle="Boutique retreats, mountain lodges, and heritage homes — every night is an experience."
      viewAllHref="/stays"
      viewAllLabel="Explore all stays"
      prevAriaLabel="Previous stays"
      nextAriaLabel="Next stays"
      railAriaLabel="Curated stays horizontal moving rail"
      cards={cards}
      loopDurationSeconds={38}
    />
  );
}
