import {
  BookingRecord,
  PublicUser,
  ReviewContribution,
  SavedTripRecord,
  WishlistEntry,
} from './types';

export type TravelerTierName =
  | 'Explorer'
  | 'Adventurer'
  | 'Trailblazer'
  | 'Voyager'
  | 'Legend';

export interface TravelerPassportStats {
  level: number;
  tier: TravelerTierName;
  nextTier: TravelerTierName | null;
  progressPct: number;
  completedTrips: number;
  upcomingTrips: number;
  destinationsExplored: number;
  activitiesCompleted: number;
  reviewsCount: number;
  savedCount: number;
  username: string;
}

export interface ProfileStrengthReport {
  percentage: number;
  missingHint: string;
  targetSection: 'personal' | 'preferences' | 'verification';
  completedChecks: number;
  totalChecks: number;
}

export interface PersonalizationHint {
  id: string;
  title: string;
  description: string;
  href: string;
}

const TIERS: { level: number; tier: TravelerTierName; minScore: number }[] = [
  { level: 1, tier: 'Explorer', minScore: 0 },
  { level: 2, tier: 'Adventurer', minScore: 3 },
  { level: 3, tier: 'Trailblazer', minScore: 7 },
  { level: 4, tier: 'Voyager', minScore: 14 },
  { level: 5, tier: 'Legend', minScore: 24 },
];

export function computeProfileStrength(user: PublicUser): ProfileStrengthReport {
  const checks: {
    done: boolean;
    hint: string;
    target: 'personal' | 'preferences' | 'verification';
  }[] = [
    {
      done: Boolean(user.fullName && user.fullName.trim().length >= 2),
      hint: 'Add your full name to personalize bookings.',
      target: 'personal',
    },
    {
      done: Boolean(user.avatarUrl),
      hint: 'Upload a profile photo for your TripJugaadu Travel Passport.',
      target: 'personal',
    },
    {
      done: Boolean(user.profile.city?.trim() && user.profile.country?.trim()),
      hint: 'Add your home city for closer weekend getaways.',
      target: 'personal',
    },
    {
      done: Boolean(user.profile.emergencyContact?.trim()),
      hint: 'Add an emergency contact for outdoor expeditions.',
      target: 'personal',
    },
    {
      done: Boolean(user.isEmailVerified),
      hint: 'Verify your email address to receive instant vouchers.',
      target: 'verification',
    },
    {
      done: Boolean(user.isPhoneVerified),
      hint: 'Verify your mobile number for operator arrival alerts.',
      target: 'verification',
    },
    {
      done:
        (user.preferences.travelStyles?.length || 0) > 0 &&
        (user.preferences.preferredActivities?.length || 0) > 0,
      hint: 'Add your travel preferences to get better recommendations.',
      target: 'preferences',
    },
    {
      done:
        typeof user.preferences.budgetMax === 'number' ||
        Boolean(user.preferences.preferredDuration) ||
        (user.preferences.accommodationPreferences?.length || 0) > 0,
      hint: 'Set your budget range, stay type, and trip pace.',
      target: 'preferences',
    },
  ];

  const completedChecks = checks.filter((c) => c.done).length;
  const firstMissing = checks.find((c) => !c.done);
  const percentage = Math.round((completedChecks / checks.length) * 100);

  return {
    percentage,
    missingHint: firstMissing
      ? firstMissing.hint
      : 'Your traveller profile is complete and ready for curated routes.',
    targetSection: firstMissing?.target || 'personal',
    completedChecks,
    totalChecks: checks.length,
  };
}

export function computeTravelPassport(
  user: PublicUser,
  trips: SavedTripRecord[],
  bookings: BookingRecord[],
  wishlist: WishlistEntry[],
  reviews: ReviewContribution[]
): TravelerPassportStats {
  const completedTripsList = trips.filter((t) => t.status === 'Completed');
  const upcomingTripsList = trips.filter(
    (t) => t.status === 'Upcoming' || t.status === 'Planned' || t.status === 'Ongoing'
  );

  const uniqueDestinations = new Set<string>();
  trips.forEach((t) => {
    if (t.status === 'Completed' || t.status === 'Upcoming' || t.status === 'Ongoing') {
      uniqueDestinations.add(t.destinationId || t.destination);
    }
  });
  bookings.forEach((b) => {
    if (b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Completed' || b.bookingStatus === 'Upcoming') {
      uniqueDestinations.add(b.destinationId || b.destination);
    }
  });

  const activitiesCompleted =
    completedTripsList.reduce((acc, t) => acc + Math.max(t.activitiesCount, t.items.length), 0) +
    bookings.filter((b) => b.bookingStatus === 'Completed' || b.bookingStatus === 'Confirmed').length;

  const score =
    completedTripsList.length * 3 +
    upcomingTripsList.length * 2 +
    uniqueDestinations.size +
    reviews.length * 2 +
    Math.min(activitiesCompleted, 10);

  let current = TIERS[0];
  let next: (typeof TIERS)[number] | null = TIERS[1];

  for (let i = 0; i < TIERS.length; i++) {
    if (score >= TIERS[i].minScore) {
      current = TIERS[i];
      next = TIERS[i + 1] || null;
    }
  }

  const progressPct = next
    ? Math.min(
        100,
        Math.max(
          8,
          Math.round(((score - current.minScore) / (next.minScore - current.minScore)) * 100)
        )
      )
    : 100;

  const baseHandle =
    user.profile.username?.trim() ||
    user.email.split('@')[0]?.replace(/[^a-z0-9._-]/gi, '').toLowerCase() ||
    'traveller';

  return {
    level: current.level,
    tier: current.tier,
    nextTier: next?.tier || null,
    progressPct,
    completedTrips: completedTripsList.length,
    upcomingTrips: upcomingTripsList.length,
    destinationsExplored: uniqueDestinations.size,
    activitiesCompleted,
    reviewsCount: reviews.length,
    savedCount: wishlist.length,
    username: `@${baseHandle.replace(/^@/, '')}`,
  };
}

export function getDaysUntilTrip(startDate: string): number | null {
  if (!startDate) return null;
  const target = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function computePersonalizationHints(
  user: PublicUser,
  trips: SavedTripRecord[],
  bookings: BookingRecord[],
  wishlist: WishlistEntry[]
): PersonalizationHint[] {
  const hints: PersonalizationHint[] = [];

  const upcoming = trips.find((t) => t.status === 'Upcoming' || t.status === 'Ongoing');
  if (upcoming) {
    const days = getDaysUntilTrip(upcoming.startDate);
    if (days !== null && days >= 0 && days <= 45) {
      hints.push({
        id: 'upcoming-countdown',
        title:
          days === 0
            ? `${upcoming.title} starts today`
            : `${upcoming.title} is ${days} ${days === 1 ? 'day' : 'days'} away`,
        description: `${upcoming.destination} · ${upcoming.travelers} ${upcoming.travelers === 1 ? 'traveller' : 'travellers'}`,
        href: `/trips/${upcoming.id}`,
      });
    }
  }

  const adventureCount = bookings.filter((b) => b.category === 'adventures').length;
  if (adventureCount >= 1 || user.preferences.travelStyles.includes('Adventure')) {
    hints.push({
      id: 'adventure-mode',
      title: 'Adventure profile active',
      description:
        adventureCount > 0
          ? `Tailored around your ${adventureCount} booked expedition${adventureCount > 1 ? 's' : ''} and terrain filters.`
          : 'Your feed prioritizes certified rafting, high-altitude treks, and outdoor expeditions.',
      href: '/adventures',
    });
  }

  const savedStays = wishlist.filter((w) => w.type === 'stay').length;
  if (savedStays >= 1) {
    hints.push({
      id: 'stay-explorer',
      title: 'Stay explorer',
      description: `You have ${savedStays} saved stay${savedStays > 1 ? 's' : ''} ready to move into a trip plan.`,
      href: '/wishlist',
    });
  }

  return hints.slice(0, 2);
}
