/**
 * TRIP CART & TRIP BUILDER DATA MODEL
 * 
 * Supports anything bookable: stays, activities, tours, transfers, rentals, etc.
 * Items are automatically grouped by City in the Trip Builder cart.
 */

export type ItemType = 'stay' | 'activity' | 'transport' | 'other';
export type PriceUnit = 'per person' | 'per night' | 'per group';

export interface BookableItem {
  id: string;
  type: ItemType;
  city: string; // e.g. 'Manali', 'Goa', 'Jaipur'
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
