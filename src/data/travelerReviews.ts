export interface TravelerReview {
  id: string;
  name: string;
  initials: string;
  rating: number;
  review: string;
  destination: string;
  region: string;
  destinationId: string;
  tripType: string;
  durationLabel: string;
  highlights?: string[];
  verified: boolean;
  date: string;
  featured?: boolean;
}

/**
 * Sample traveler stories grounded in TripJugaadu destinations and bookable routes.
 * Set `verified: true` only when backed by verified post-trip booking records from the API.
 */
export const TRAVELER_REVIEWS: TravelerReview[] = [
  {
    id: 'story-rishikesh',
    name: 'Priya Sharma',
    initials: 'PS',
    rating: 5,
    review:
      'Rishikesh was already on our list, and pairing Grade III white water rafting with a riverside stay in Tapovan in one itinerary saved us hours of coordinating separate operators.',
    destination: 'Rishikesh',
    region: 'Uttarakhand',
    destinationId: 'rishikesh',
    tripType: 'Adventure Trip',
    durationLabel: '4 Days',
    highlights: ['White Water Rafting', 'Riverside Retreat'],
    verified: false,
    date: 'Oct 2026',
    featured: true,
  },
  {
    id: 'story-manali',
    name: 'Rahul Verma',
    initials: 'RV',
    rating: 5,
    review:
      'Having our Old Manali timber lodge and early Hampta Pass trail timing planned side by side meant our family never lost mornings sorting out transfers.',
    destination: 'Manali',
    region: 'Himachal Pradesh',
    destinationId: 'manali',
    tripType: 'Family Trip',
    durationLabel: '5 Days',
    verified: false,
    date: 'Sep 2026',
  },
  {
    id: 'story-ladakh',
    name: 'Ananya Nair',
    initials: 'AN',
    rating: 5,
    review:
      'Seeing acclimatization pacing, Pangong Lake stargazer domes, and dark-sky windows laid out day by day took the guesswork out of high-altitude planning.',
    destination: 'Ladakh',
    region: 'Jammu & Kashmir',
    destinationId: 'ladakh',
    tripType: 'Expedition',
    durationLabel: '7 Days',
    verified: false,
    date: 'Aug 2026',
  },
  {
    id: 'story-goa',
    name: 'Kabir & Meera',
    initials: 'KM',
    rating: 5,
    review:
      'We skipped the usual beach strip and combined a restored Assagao courtyard villa with a morning Grande Island dive. Everything felt intentional.',
    destination: 'Goa',
    region: 'Western India',
    destinationId: 'goa',
    tripType: "Couple's Getaway",
    durationLabel: '4 Days',
    verified: false,
    date: 'Nov 2026',
  },
  {
    id: 'story-kasol',
    name: 'Devansh Kapoor',
    initials: 'DK',
    rating: 4,
    review:
      'Crossing the suspension bridge into Chalal for an eco camp and guided Parvati riverside trails made a short weekend escape feel genuinely unhurried.',
    destination: 'Kasol',
    region: 'Himachal Pradesh',
    destinationId: 'kasol',
    tripType: 'Weekend Trip',
    durationLabel: '3 Days',
    verified: false,
    date: 'Oct 2026',
  },
  {
    id: 'story-mussoorie',
    name: 'Sneha Kulkarni',
    initials: 'SK',
    rating: 5,
    review:
      'Staying near Library Chowk and timing our ridge walks early turned Mussoorie from a rushed hill-station weekend into a calm heritage break.',
    destination: 'Mussoorie',
    region: 'Uttarakhand',
    destinationId: 'mussoorie',
    tripType: 'Friends Trip',
    durationLabel: '3 Days',
    verified: false,
    date: 'Oct 2026',
  },
];

export function getReviewSummary(reviews: TravelerReview[]) {
  if (reviews.length === 0) {
    return { averageRating: 0, count: 0 };
  }
  const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
  return {
    averageRating: Number((sum / reviews.length).toFixed(1)),
    count: reviews.length,
  };
}
