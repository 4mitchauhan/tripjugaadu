'use client';

import React, { useMemo } from 'react';
import { Destination, Adventure, Stay } from '@/lib/data';
import { getCityProfile, CityProfileData } from '@/lib/destinationProfiles';

import DestinationHero from '@/components/destination/DestinationHero';
import DestinationNav from '@/components/destination/DestinationNav';
import DestinationSnapshot from '@/components/destination/DestinationSnapshot';
import ExperienceSelector from '@/components/destination/ExperienceSelector';
import AdventureWorld from '@/components/destination/AdventureWorld';
import StayCollection from '@/components/destination/StayCollection';
import MustVisitGallery from '@/components/destination/MustVisitGallery';
import HiddenGems from '@/components/destination/HiddenGems';
import InteractiveMap from '@/components/destination/InteractiveMap';
import DayPlanner from '@/components/destination/DayPlanner';
import TripBuilderCTA from '@/components/destination/TripBuilderCTA';
import RelatedDestinationsSection from '@/components/destination/RelatedDestinationsSection';

interface DestinationClientProps {
  dest: Destination;
  adventures: Adventure[];
  stays: Stay[];
}

export default function DestinationClient({ dest }: DestinationClientProps) {
  const profile: CityProfileData = useMemo(() => {
    return getCityProfile(dest.id || dest.name);
  }, [dest.id, dest.name]);

  const cityName = profile.name || dest.name;

  return (
    <div className="bg-[#010611] text-[#F4F7FA] min-h-screen selection:bg-cyan-400 selection:text-slate-950">
      {/* 1. LAYERED CINEMATIC HERO */}
      <DestinationHero profile={profile} />

      {/* 2. FLOATING STICKY SECTION CONTROL BAR */}
      <DestinationNav />

      {/* 3. DESTINATION DASHBOARD */}
      <DestinationSnapshot profile={profile} />

      {/* 4. INTERACTIVE EXPERIENCE SELECTOR */}
      <ExperienceSelector destinationName={cityName} />

      {/* 5. ADVENTURE SECTION */}
      <AdventureWorld
        destinationName={cityName}
        adventures={profile.adventures}
      />

      {/* 6. STAY SECTION */}
      <StayCollection
        destinationName={cityName}
        stays={profile.stays}
      />

      {/* 7. MUST-VISIT SECTION */}
      <MustVisitGallery
        destinationName={cityName}
        places={profile.nearbyPlaces}
      />

      {/* 8. HIDDEN GEMS */}
      <HiddenGems
        cityName={cityName}
        gems={profile.hiddenGems}
      />

      {/* 9. INTERACTIVE MAP */}
      <InteractiveMap
        cityName={cityName}
        markers={profile.mapMarkers}
      />

      {/* 10. DAY PLANNER */}
      <DayPlanner
        cityName={cityName}
        slots={profile.timeline?.slots}
      />

      {/* 11. TRIP BUILDER SECTION (Single unified link) */}
      <TripBuilderCTA
        cityName={cityName}
        heroImage={profile.heroImage}
      />

      {/* 12. RELATED ESCAPES */}
      <RelatedDestinationsSection
        currentCityId={profile.id}
        destinations={profile.relatedDestinations}
      />
    </div>
  );
}
