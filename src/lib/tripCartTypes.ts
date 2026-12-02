/**
 * TRIP CART & TRIP BUILDER DATA MODEL
 * 
 * Supports anything bookable: stays, activities, tours, transfers, rentals, etc.
 * Items are automatically grouped by City in the Trip Builder cart.
 */

export type ItemType =
  | 'stay'
  | 'adventure'
  | 'experience'
  | 'package'
  | 'activity'
  | 'transport'
  | 'other';

export type CanonicalCartItemType =
  | 'STAY'
  | 'ADVENTURE'
  | 'EXPERIENCE'
  | 'PACKAGE'
  | 'TRANSPORT'
  | 'OTHER';

export type PriceUnit = 'per person' | 'per night' | 'per group';

export const BOOKABLE_ITEM_TYPES: ReadonlySet<string> = new Set([
  'stay',
  'adventure',
  'experience',
  'package',
  'activity',
  'transport',
  'other',
  'STAY',
  'ADVENTURE',
  'EXPERIENCE',
  'PACKAGE',
  'ACTIVITY',
  'TRANSPORT',
  'OTHER',
]);

export function toCanonicalItemType(type?: string): CanonicalCartItemType {
  const t = String(type || '').trim().toLowerCase();
  if (t === 'stay') return 'STAY';
  if (t === 'adventure' || t === 'activity') return 'ADVENTURE';
  if (t === 'experience') return 'EXPERIENCE';
  if (t === 'package') return 'PACKAGE';
  if (t === 'transport') return 'TRANSPORT';
  return 'EXPERIENCE';
}

export function normalizeBaseItemId(rawId: string, itemType?: string): string {
  const trimmed = String(rawId || '').trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.includes(':')) {
    const [, ...rest] = trimmed.split(':');
    return rest.join(':');
  }
  const canonical = toCanonicalItemType(itemType);
  if (canonical === 'ADVENTURE' && trimmed.startsWith('adv-')) return trimmed.slice(4);
  if (canonical === 'STAY' && trimmed.startsWith('stay-')) return trimmed.slice(5);
  if (canonical === 'EXPERIENCE' && trimmed.startsWith('exp-')) return trimmed.slice(4);
  if (canonical === 'PACKAGE' && trimmed.startsWith('pkg-')) return trimmed.slice(4);
  return trimmed;
}

export function getCartItemKey(itemTypeOrKey: string, itemId?: string): string {
  if (itemId !== undefined) {
    const canonical = toCanonicalItemType(itemTypeOrKey);
    return `${canonical}:${normalizeBaseItemId(itemId, canonical)}`;
  }
  const raw = String(itemTypeOrKey || '').trim().toLowerCase();
  if (raw.includes(':')) {
    const [prefix, ...rest] = raw.split(':');
    const canonical = toCanonicalItemType(prefix);
    return `${canonical}:${normalizeBaseItemId(rest.join(':'), canonical)}`;
  }
  if (raw.startsWith('stay-')) return `STAY:${raw.slice(5)}`;
  if (raw.startsWith('adv-')) return `ADVENTURE:${raw.slice(4)}`;
  if (raw.startsWith('exp-')) return `EXPERIENCE:${raw.slice(4)}`;
  if (raw.startsWith('pkg-')) return `PACKAGE:${raw.slice(4)}`;
  return `ITEM:${raw}`;
}

export interface DestinationMeta {
  destinationId: string;
  destinationName: string;
}

const DESTINATION_ALIAS_TABLE: Array<{ keywords: string[]; id: string; name: string }> = [
  { keywords: ['rishikesh', 'shivpuri', 'tapovan', 'mohanchatti', 'mohan chatti', 'triveni', 'lakshman jhula', 'laxman jhula', 'ganga'], id: 'destination-rishikesh', name: 'Rishikesh' },
  { keywords: ['tehri'], id: 'destination-tehri', name: 'Tehri' },
  { keywords: ['ladakh', 'leh', 'pangong', 'nubra', 'zanskar', 'spangmik', 'khardung', 'chadar', 'markha'], id: 'destination-ladakh', name: 'Ladakh' },
  { keywords: ['manali', 'solang', 'rohtang', 'hampta', 'old manali', 'vashisht'], id: 'destination-manali', name: 'Manali' },
  { keywords: ['kasol', 'parvati', 'kheerganga', 'tosh', 'malana', 'chalal'], id: 'destination-kasol', name: 'Kasol' },
  { keywords: ['goa', 'assagao', 'palolem', 'baga', 'anjuna', 'panaji', 'calangute', 'grande island', 'chorao'], id: 'destination-goa', name: 'Goa' },
  { keywords: ['mussoorie', 'landour', 'dhanaulti'], id: 'destination-mussoorie', name: 'Mussoorie' },
  { keywords: ['bir', 'billing'], id: 'destination-bir-billing', name: 'Bir Billing' },
  { keywords: ['spiti', 'kaza', 'chandra taal'], id: 'destination-spiti-valley', name: 'Spiti Valley' },
  { keywords: ['meghalaya', 'shillong', 'cherrapunji', 'dawki'], id: 'destination-meghalaya', name: 'Meghalaya' },
  { keywords: ['jaipur', 'samode', 'amber'], id: 'destination-jaipur', name: 'Jaipur' },
  { keywords: ['varanasi'], id: 'destination-varanasi', name: 'Varanasi' },
  { keywords: ['munnar'], id: 'destination-munnar', name: 'Munnar' },
  { keywords: ['nilgiris', 'bastar'], id: 'destination-nilgiris-bastar', name: 'Nilgiris / Bastar' },
  { keywords: ['uttarakhand'], id: 'destination-rishikesh', name: 'Rishikesh' },
  { keywords: ['himachal'], id: 'destination-himachal', name: 'Himachal Pradesh' },
];

const KNOWN_CITY_PLACE_IDS = new Set([
  'place-rishikesh',
  'place-ladakh',
  'place-manali',
  'place-kasol',
  'place-goa',
  'place-mussoorie',
  'place-bir-billing',
  'place-spiti-valley',
  'place-meghalaya',
  'place-tehri',
  'place-himachal',
]);

export function resolveDestinationMeta(
  locationOrCity?: string,
  explicitDestinationId?: string
): DestinationMeta {
  const idRaw = String(explicitDestinationId || '').trim().toLowerCase();
  if (idRaw) {
    const byId = DESTINATION_ALIAS_TABLE.find(
      (entry) => entry.id === idRaw || entry.id === `destination-${idRaw}`
    );
    if (byId) {
      return {
        destinationId: byId.id,
        destinationName: locationOrCity?.trim() || byId.name,
      };
    }
  }

  const normalized = String(locationOrCity || '').trim().toLowerCase();
  if (normalized) {
    const matched = DESTINATION_ALIAS_TABLE.find((entry) =>
      entry.keywords.some((kw) => normalized.includes(kw))
    );
    if (matched) {
      return {
        destinationId: matched.id,
        destinationName: matched.name,
      };
    }
    const slug = normalized
      .replace(/^destination-/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return {
      destinationId: `destination-${slug || 'india'}`,
      destinationName: String(locationOrCity).split(',')[0].trim() || 'India',
    };
  }

  return {
    destinationId: 'destination-india',
    destinationName: 'India',
  };
}

export function isDestinationLevelEntry(candidate: {
  id?: string;
  itemId?: string;
  type?: string;
  itemType?: string;
  category?: string;
}): boolean {
  const typeLower = String(candidate.itemType || candidate.type || '').trim().toLowerCase();
  if (typeLower === 'destination' || typeLower === 'city' || typeLower === 'place-wall') {
    return true;
  }
  const catLower = String(candidate.category || '').trim().toLowerCase();
  if (catLower === 'destination blueprint' || catLower === 'destination') {
    return true;
  }
  const idLower = String(candidate.itemId || candidate.id || '').trim().toLowerCase();
  if (KNOWN_CITY_PLACE_IDS.has(idLower) || idLower.startsWith('dest-') || idLower.startsWith('destination-')) {
    return true;
  }
  return false;
}

export interface BookableItem {
  id: string;
  itemId?: string; // Raw underlying catalog inventory ID
  itemType?: CanonicalCartItemType;
  type: ItemType;
  destinationId?: string; // Stable canonical destination ID used for grouping
  destinationName?: string; // Human-readable destination heading
  city: string; // Display city alias (synced with destinationName)
  title: string;
  image: string;
  price: number; // numeric price in INR
  priceUnit: PriceUnit;
  duration?: string; // e.g. '3-4 Hours', 'Overnight'
  availableDates?: string[]; // ISO date strings 'YYYY-MM-DD'
  maxGuests: number;
  timeSlots?: string[]; // e.g. ['09:00 AM', '02:00 PM', '05:00 PM']
  description?: string;
  rating?: number;
  reviewCount?: number;
}

export interface TripCartItem {
  cartItemId: string; // Unique instance ID: itemId + dates
  itemKey?: string; // Canonical `${itemType}:${itemId}` key
  itemType?: CanonicalCartItemType;
  itemId?: string;
  destinationId: string;
  destinationName: string;
  item: BookableItem;
  startDate?: string; // ISO date string 'YYYY-MM-DD' (check-in for stays, tour date for activities)
  endDate?: string;   // ISO date string 'YYYY-MM-DD' (check-out for stays)
  timeSlot?: string;  // e.g. '09:00 AM'
  guests: number;
  nights?: number;    // Calculated for stays
  calculatedPrice: number; // Computed based on priceUnit, nights, and guests
  addedAt: number;
}

export interface CityTripGroup {
  destinationId: string;
  destinationName: string;
  city: string;
  items: TripCartItem[];
  subtotal: number;
  hasDateWarnings: boolean;
  warnings: string[];
  stays: TripCartItem[];
  activities: TripCartItem[];
}

export interface ClashingWarning {
  city: string;
  type: 'time_clash' | 'uncovered_activity' | 'missing_date';
  message: string;
  itemIds: string[];
}

export interface CheckoutCustomer {
  fullName: string;
  email: string;
  phone: string;
  specialRequests?: string;
  notes?: string;
}

export interface TripBookingResult {
  bookingId: string;
  createdAt: string;
  customer: CheckoutCustomer;
  cityGroups: CityTripGroup[];
  totalItems: number;
  subtotal: number;
  serviceFee?: number;
  discountAmount?: number;
  appliedCoupon?: string | null;
  gstAmount: number;
  grandTotal: number;
  paymentMethod: 'razorpay' | 'stripe' | 'pay_later';
  paymentStatus: 'paid' | 'pending';
}

/**
 * HELPER: Generate next N days from today as available dates
 */
export function generateFutureDates(count: number = 60): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

const DEFAULT_DATES = generateFutureDates(60);

/**
 * 3-CITY PLACEHOLDER CATALOG (Manali, Goa, Jaipur)
 * Ready to be added to any trip across the project
 */
export const THREE_CITY_SAMPLE_CATALOG: BookableItem[] = [
  // ── MANALI ──
  {
    id: 'manali-snow-pine-lodge',
    type: 'stay',
    city: 'Manali',
    title: 'Snow Pine Mountain Lodge & Hearth',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=640&q=75',
    price: 4999,
    priceUnit: 'per night',
    duration: 'Min 1 Night',
    availableDates: DEFAULT_DATES,
    maxGuests: 6,
    description: 'Traditional wood-and-stone alpine chalets with crackling hearths and sweeping Rohtang views.',
    rating: 4.8,
    reviewCount: 164
  },
  {
    id: 'manali-solang-paragliding',
    type: 'activity',
    city: 'Manali',
    title: 'Solang High-Glide Paragliding Tandem',
    image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=640&q=75',
    price: 3200,
    priceUnit: 'per person',
    duration: '2 Hours',
    availableDates: DEFAULT_DATES,
    maxGuests: 10,
    timeSlots: ['09:00 AM', '11:30 AM', '02:30 PM', '04:00 PM'],
    description: 'Launch off the Solang slope with a certified pilot and soar over deodar pine forests.',
    rating: 4.9,
    reviewCount: 220
  },
  {
    id: 'manali-jogini-waterfall-trek',
    type: 'activity',
    city: 'Manali',
    title: 'Jogini Falls Sunrise Guided Hike',
    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=640&q=75',
    price: 1200,
    priceUnit: 'per person',
    duration: '3.5 Hours',
    availableDates: DEFAULT_DATES,
    maxGuests: 12,
    timeSlots: ['06:30 AM', '09:00 AM', '03:00 PM'],
    description: 'Trek through apple orchards and pine canopies up to the sacred multi-tiered cascade.',
    rating: 4.7,
    reviewCount: 88
  },

  // ── GOA ──
  {
    id: 'goa-portuguese-villa',
    type: 'stay',
    city: 'Goa',
    title: 'Portuguese Heritage Courtyard Villa',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=640&q=75',
    price: 8900,
    priceUnit: 'per night',
    duration: 'Min 2 Nights',
    availableDates: DEFAULT_DATES,
    maxGuests: 8,
    description: 'Restored 18th-century Portuguese estate with red-oxide floors, azulejo tiles, and private plunge pool.',
    rating: 4.8,
    reviewCount: 188
  },
  {
    id: 'goa-scuba-grande-island',
    type: 'activity',
    city: 'Goa',
    title: 'Grande Island Scuba Diving & Snorkeling',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=640&q=75',
    price: 3999,
    priceUnit: 'per person',
    duration: 'Half Day',
    availableDates: DEFAULT_DATES,
    maxGuests: 15,
    timeSlots: ['07:30 AM', '08:30 AM'],
    description: 'Speedboat transfer, coral reef dive session with PADI master, underwater video included.',
    rating: 4.8,
    reviewCount: 310
  },
  {
    id: 'goa-chorao-kayaking',
    type: 'activity',
    city: 'Goa',
    title: 'Chorão Island Mangrove Sunset Kayak',
    image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=640&q=75',
    price: 1850,
    priceUnit: 'per person',
    duration: '2.5 Hours',
    availableDates: DEFAULT_DATES,
    maxGuests: 8,
    timeSlots: ['06:30 AM', '04:00 PM'],
    description: 'Silent paddle through serene backwater channels and Dr. Salim Ali Bird Sanctuary.',
    rating: 4.9,
    reviewCount: 142
  },

  // ── JAIPUR ──
  {
    id: 'jaipur-haveli-palace',
    type: 'stay',
    city: 'Jaipur',
    title: 'Samode Royal Haveli & Heritage Courtyard',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=640&q=75',
    price: 7500,
    priceUnit: 'per night',
    duration: 'Min 1 Night',
    availableDates: DEFAULT_DATES,
    maxGuests: 4,
    description: 'Antique frescoed suites, marble fountains, rooftop sunset views of the Aravalli hills.',
    rating: 4.9,
    reviewCount: 205
  },
  {
    id: 'jaipur-amber-balloon-safari',
    type: 'activity',
    city: 'Jaipur',
    title: 'Sunrise Hot Air Balloon over Amber Fort',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=75',
    price: 8500,
    priceUnit: 'per person',
    duration: '1 Hour Flight',
    availableDates: DEFAULT_DATES,
    maxGuests: 8,
    timeSlots: ['05:45 AM', '06:15 AM'],
    description: 'Float high above ancient palace walls, desert fortresses, and rustic Rajasthani villages.',
    rating: 5.0,
    reviewCount: 94
  },
  {
    id: 'jaipur-heritage-street-food',
    type: 'activity',
    city: 'Jaipur',
    title: 'Walled City Night Bazaar & Street Food Crawl',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=640&q=75',
    price: 1450,
    priceUnit: 'per person',
    duration: '3 Hours',
    availableDates: DEFAULT_DATES,
    maxGuests: 12,
    timeSlots: ['05:30 PM', '07:00 PM'],
    description: 'Sample authentic pyaaz kachoris, rabdi, lassi, and royal ghewar with a local culinary storyteller.',
    rating: 4.8,
    reviewCount: 167
  }
];
