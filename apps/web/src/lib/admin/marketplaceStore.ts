import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  ADVENTURES,
  DESTINATIONS,
  STAYS,
} from '@/lib/data';
import { TRAVELER_REVIEWS } from '@/data/travelerReviews';
import {
  loadMarketplaceStateFromPg,
  syncMarketplaceRelationalTables,
} from '@/lib/db/marketplacePostgres';
import { AdminResource } from './rbac';
import {
  AdminActivity,
  AdminAuditLog,
  AdminBooking,
  AdminCmsConfig,
  AdminCommissionRule,
  AdminCoupon,
  AdminCustomer,
  AdminDestination,
  AdminEnquiry,
  AdminHotel,
  AdminMediaAsset,
  AdminNotificationTemplate,
  AdminPackage,
  AdminPayment,
  AdminPayout,
  AdminProvider,
  AdminReview,
  AdminStaffUser,
  AdminSupportTicket,
  AdminSystemSettings,
} from './types';

export interface MarketplaceStoreState {
  customers: AdminCustomer[];
  providers: AdminProvider[];
  destinations: AdminDestination[];
  activities: AdminActivity[];
  hotels: AdminHotel[];
  packages: AdminPackage[];
  bookings: AdminBooking[];
  enquiries: AdminEnquiry[];
  payments: AdminPayment[];
  payouts: AdminPayout[];
  commissions: AdminCommissionRule[];
  coupons: AdminCoupon[];
  reviews: AdminReview[];
  cms: AdminCmsConfig;
  media: AdminMediaAsset[];
  support: AdminSupportTicket[];
  notifications: AdminNotificationTemplate[];
  staff: AdminStaffUser[];
  auditLogs: AdminAuditLog[];
  settings: AdminSystemSettings;
}

const STATE_FILE_PATH = path.join(os.tmpdir(), 'tj-marketplace-state-v2.json');

const globalForStore = globalThis as typeof globalThis & {
  __tjMarketplaceStore?: MarketplaceStoreState;
  __tjPgHydrated?: boolean;
};

export async function ensureMarketplaceHydrated(): Promise<MarketplaceStoreState> {
  if (globalForStore.__tjPgHydrated && globalForStore.__tjMarketplaceStore) {
    return globalForStore.__tjMarketplaceStore;
  }

  const fromPg = await loadMarketplaceStateFromPg();
  if (fromPg) {
    globalForStore.__tjMarketplaceStore = fromPg;
    globalForStore.__tjPgHydrated = true;
    return fromPg;
  }

  const localOrSeeded = getMarketplaceStore();
  globalForStore.__tjPgHydrated = true;
  await syncMarketplaceRelationalTables(localOrSeeded);
  return localOrSeeded;
}

export async function persistMarketplaceStoreAsync(): Promise<void> {
  persistMarketplaceStore();
  if (globalForStore.__tjMarketplaceStore) {
    await syncMarketplaceRelationalTables(globalForStore.__tjMarketplaceStore);
  }
}

function createInitialState(): MarketplaceStoreState {
  const destinations: AdminDestination[] = DESTINATIONS.map((d, idx) => ({
    id: d.id,
    slug: d.id,
    name: d.name,
    region: d.region,
    state: d.region,
    category: d.category,
    days: d.days,
    budgetApprox: idx < 3 ? '₹12,000 – ₹22,000' : '₹15,000 – ₹32,000',
    bestTime: d.id === 'ladakh' ? 'Jun – Sep' : d.id === 'goa' ? 'Nov – Feb' : 'Oct – May',
    coordinates:
      d.id === 'rishikesh'
        ? '30.0869° N, 78.2676° E'
        : d.id === 'manali'
        ? '32.2432° N, 77.1892° E'
        : '28.6139° N, 77.2090° E',
    heroImage: d.image,
    gallery: [d.image],
    description: d.description,
    highlights: [d.category, d.days, d.region],
    featured: idx < 4,
    popular: idx < 5,
    sortOrder: idx + 1,
    inTripBuilder: true,
    seoTitle: `${d.name} Travel Guide, Adventures & Stays | TripJugaadu`,
    seoDescription: d.description,
    status: 'PUBLISHED',
  }));

  const activities: AdminActivity[] = ADVENTURES.map((a, idx) => ({
    id: a.id,
    slug: a.id,
    name: a.name,
    category: idx === 0 || idx === 5 ? 'Water Sports' : idx === 1 || idx === 4 ? 'Trekking & Camping' : 'Air & Thrill',
    destination: a.location,
    providerName:
      a.location === 'Rishikesh'
        ? 'Ganga White Water Expeditions'
        : 'Himalayan Ridge Trekkers Co.',
    description: a.description,
    image: a.image,
    price: parseInt(String(a.price).replace(/[^0-9]/g, ''), 10) || 2999,
    discountPct: idx === 0 ? 10 : 0,
    duration: a.duration,
    capacity: 18,
    available: true,
    minAge: a.difficulty === 'Extreme' ? 18 : 12,
    difficulty: a.difficulty,
    safetyInfo: 'Certified guides, UIAA/BIS safety gear, and pre-briefing included.',
    meetingPoint: `${a.location} Base Camp Check-in Desk`,
    cancellationPolicy: 'Free cancellation up to 48 hours prior to slot.',
    featured: idx < 4,
    inTripBuilder: true,
    sortOrder: idx + 1,
    status: 'PUBLISHED',
  }));

  const hotels: AdminHotel[] = STAYS.map((s, idx) => ({
    id: s.id,
    slug: s.id,
    name: s.name,
    propertyType: s.id.includes('villa')
      ? 'Villa'
      : s.id.includes('camp') || s.id.includes('stargazer')
      ? 'Camp'
      : s.id.includes('palace') || s.id.includes('retreat')
      ? 'Resort'
      : 'Hotel',
    ownerProvider:
      idx % 2 === 0
        ? 'Tapovan Riverfront Hospitality'
        : 'Himalayan Pine Hospitality Group',
    location: s.location,
    destination: s.location.split(',').pop()?.trim() || 'India',
    image: s.image,
    description: s.description || '',
    amenities: s.amenities,
    roomTypes: ['Deluxe Panoramic', 'River / Valley Suite'],
    roomCapacity: 14,
    pricePerNight: s.numericPrice || 5500,
    available: true,
    checkInTime: '01:00 PM',
    checkOutTime: '11:00 AM',
    cancellationPolicy: 'Free modification up to 72 hours before check-in.',
    contactPhone: '+91 98180 44210',
    rating: Number(s.rating) || 4.8,
    verified: true,
    featured: idx < 4,
    inTripBuilder: true,
    status: 'PUBLISHED',
  }));

  // Add one pending partner-submitted hotel for Approval Queue testing
  hotels.push({
    id: 'hotel-pending-01',
    slug: 'spiti-mudhouse-kaza',
    name: 'Kaza High-Altitude Eco Mudhouse',
    propertyType: 'Homestay',
    ownerProvider: 'Spiti Heritage Stays',
    location: 'Kaza, Spiti Valley',
    destination: 'Spiti Valley',
    image: DESTINATIONS[0].image,
    description: 'Traditional passive-solar mudhouse overlooking Spiti river valley.',
    amenities: ['Solar Heating', 'Home-cooked Thukpa', 'Oxygen Cylinder Ready'],
    roomTypes: ['Traditional Mud Suite'],
    roomCapacity: 6,
    pricePerNight: 3600,
    available: true,
    checkInTime: '12:00 PM',
    checkOutTime: '10:00 AM',
    cancellationPolicy: '72-hour notice prior to arrival.',
    contactPhone: '+91 94180 65432',
    rating: 4.9,
    verified: false,
    featured: false,
    inTripBuilder: false,
    status: 'PENDING_APPROVAL',
  });

  const packages: AdminPackage[] = [
    {
      id: 'pkg-rishi-01',
      slug: 'rishikesh-adrenaline-weekend',
      name: 'Rishikesh Rafting, Bungee & Ganga Retreat (3D/2N)',
      destination: 'Rishikesh',
      durationLabel: '3 Days / 2 Nights',
      image: DESTINATIONS[2].image,
      description: 'Complete adventure bundle pairing Grade III/IV rafting, 83m bungee, and Tapovan cliff stay.',
      price: 16999,
      discountPct: 10,
      activitiesIncluded: ['White Water Rafting', 'Bungee Jumping (83m)'],
      hotelsIncluded: ['Riverside Luxury Retreat & Glass Spa'],
      transportIncluded: 'Dehradun Airport AC SUV Pickup & Drop',
      inclusions: ['2 nights riverfront stay', 'Certified rafting & bungee pass', 'Breakfast & bonfire dinner'],
      exclusions: ['Personal camera footage', 'Lunch en route'],
      pickupDrop: 'Dehradun Airport / Haridwar Railway Station',
      itinerary: [
        { dayNumber: 1, title: 'Arrival & Ganga Aarti', summary: 'Tapovan check-in, sunset cliff walk & evening Aarti.' },
        { dayNumber: 2, title: 'Shivpuri Rapids & Zipline', summary: 'Morning 16km rafting followed by valley zipline.' },
        { dayNumber: 3, title: 'Mohanchatti Bungee & Departure', summary: 'Early jump slot and return transfer.' },
      ],
      available: true,
      cancellationPolicy: 'Free reschedule up to 5 days prior.',
      seoTitle: 'Rishikesh Adventure Package 3D/2N | TripJugaadu',
      seoDescription: 'Book Rishikesh rafting, bungee and cliff stay in one curated package.',
      featured: true,
      inTripBuilder: true,
      status: 'PUBLISHED',
    },
    {
      id: 'pkg-ladakh-02',
      slug: 'ladakh-pangong-expedition',
      name: 'Ladakh High Passes & Pangong Stargazer Trail (6D/5N)',
      destination: 'Ladakh',
      durationLabel: '6 Days / 5 Nights',
      image: DESTINATIONS[4].image,
      description: 'Acclimatized Leh expedition with Nubra dunes, Khardung La, and Pangong geodesic domes.',
      price: 29500,
      discountPct: 5,
      activitiesIncluded: ['High-Altitude Astrophotography'],
      hotelsIncluded: ['Pangong Tso Stargazer Glamping Domes'],
      transportIncluded: 'Private Toyota Innova Crysta with Inner Line Permits',
      inclusions: ['Inner Line Permits', 'All meals on Pangong circuit', 'Oxygen backup'],
      exclusions: ['Flights to Leh', 'Camel safari fees'],
      pickupDrop: 'Kushok Bakula Rimpochee Airport, Leh',
      itinerary: [
        { dayNumber: 1, title: 'Leh Acclimatization', summary: 'Rest, hydration & Shanti Stupa sunset.' },
        { dayNumber: 2, title: 'Nubra via Khardung La', summary: 'Drive over 17,582 ft pass to Hunder dunes.' },
        { dayNumber: 3, title: 'Pangong Lake Domes', summary: 'Shyok river route & Milky Way night sky watch.' },
      ],
      available: true,
      cancellationPolicy: '7 days notice for full credit.',
      seoTitle: 'Ladakh Pangong Expedition Package | TripJugaadu',
      seoDescription: '6-day acclimatized Ladakh & Pangong Stargazer expedition.',
      featured: true,
      inTripBuilder: true,
      status: 'PUBLISHED',
    },
    {
      id: 'pkg-draft-03',
      slug: 'spiti-winter-circuit-draft',
      name: 'Spiti Valley Snow Leopard Winter Trail (7D/6N)',
      destination: 'Spiti Valley',
      durationLabel: '7 Days / 6 Nights',
      image: DESTINATIONS[0].image,
      description: 'Specialized winter expedition with local Kibber trackers and solar homestays.',
      price: 38000,
      discountPct: 0,
      activitiesIncluded: ['Wildlife Tracking', 'High-Altitude Homestays'],
      hotelsIncluded: ['Kaza High-Altitude Eco Mudhouse'],
      transportIncluded: '4x4 Winter Scorpio Caravan',
      inclusions: ['Spotter guide fees', 'All meals'],
      exclusions: ['Thermal gear rental'],
      pickupDrop: 'Shimla Heritage Bus Terminal',
      itinerary: [
        { dayNumber: 1, title: 'Shimla to Kalpa', summary: 'Kinnaur gorge scenic transit.' },
      ],
      available: false,
      cancellationPolicy: 'Weather flexible reschedule.',
      seoTitle: 'Spiti Winter Trail',
      seoDescription: 'Spiti winter circuit.',
      featured: false,
      inTripBuilder: false,
      status: 'REVIEW',
    },
  ];

  const customers: AdminCustomer[] = [
    {
      id: 'usr-amit-01',
      fullName: 'Amit Sharma',
      email: 'amit@tripjugaadu.com',
      phone: '+91 98765 43210',
      city: 'Dehradun',
      status: 'ACTIVE',
      bookingsCount: 4,
      enquiriesCount: 1,
      savedTripsCount: 3,
      reviewsCount: 1,
      totalSpent: 20946,
      refundsTotal: 0,
      couponsUsed: ['TRIP15'],
      internalNotes: 'Repeat Rishikesh & Manali adventurer.',
      joinedAt: '2026-10-01T10:00:00.000Z',
      lastActiveAt: '2026-11-29T18:00:00.000Z',
    },
    {
      id: 'cust-priya-02',
      fullName: 'Priya Verma',
      email: 'priya.verma@example.com',
      phone: '+91 98112 44012',
      city: 'New Delhi',
      status: 'ACTIVE',
      bookingsCount: 2,
      enquiriesCount: 2,
      savedTripsCount: 2,
      reviewsCount: 1,
      totalSpent: 34200,
      refundsTotal: 1800,
      couponsUsed: ['WELCOME10'],
      internalNotes: 'Prefers family boutique villas and lake stays.',
      joinedAt: '2026-10-14T11:30:00.000Z',
      lastActiveAt: '2026-11-28T09:15:00.000Z',
    },
    {
      id: 'cust-arjun-03',
      fullName: 'Arjun Seth',
      email: 'arjun.seth@example.com',
      phone: '+91 97654 22109',
      city: 'Mumbai',
      status: 'ACTIVE',
      bookingsCount: 1,
      enquiriesCount: 1,
      savedTripsCount: 1,
      reviewsCount: 0,
      totalSpent: 15996,
      refundsTotal: 0,
      couponsUsed: [],
      internalNotes: '',
      joinedAt: '2026-11-05T15:20:00.000Z',
      lastActiveAt: '2026-11-27T14:40:00.000Z',
    },
  ];

  const providers: AdminProvider[] = [
    {
      id: 'prov-01',
      businessName: 'Ganga White Water Expeditions',
      ownerName: 'Vikram Negi',
      email: 'operator@himalayaexpeditions.com',
      phone: '+91 98765 00001',
      location: 'Shivpuri, Rishikesh',
      category: 'Adventure Operator',
      services: ['White Water Rafting', 'Over-The-River Zipline', 'Cliff Camping'],
      description: 'Govt-certified Ganga river rafting & rope adventure specialists since 2014.',
      documents: [
        { label: 'Uttarakhand Tourism Reg.', refNo: 'UK-TOUR-44192', verified: true },
        { label: 'GST Certificate', refNo: '05AAACW9912K1Z3', verified: true },
      ],
      bankAccountSummary: 'HDFC •••• 4821 (IFSC: HDFC0001204)',
      commissionOverridePct: 15,
      listingsCount: 5,
      bookingsCount: 64,
      revenue: 248000,
      rating: 4.9,
      status: 'VERIFIED',
      notes: 'Top-rated safety record in Shivpuri corridor.',
      appliedAt: '2026-09-12T08:00:00.000Z',
    },
    {
      id: 'prov-02',
      businessName: 'Tapovan Riverfront Hospitality',
      ownerName: 'Meenakshi Rawat',
      email: 'concierge@riversiderishikesh.in',
      phone: '+91 98180 44210',
      location: 'Tapovan, Rishikesh',
      category: 'Boutique Stays & Spa',
      services: ['Riverside Luxury Retreat & Glass Spa'],
      description: 'Boutique riverside suites and wellness glass spa decks.',
      documents: [
        { label: 'FSSAI & Hospitality License', refNo: 'FSSAI-12623009', verified: true },
        { label: 'PAN Verification', refNo: 'AABCT8821P', verified: true },
      ],
      bankAccountSummary: 'ICICI •••• 9104 (IFSC: ICIC0000812)',
      commissionOverridePct: 12,
      listingsCount: 3,
      bookingsCount: 41,
      revenue: 312000,
      rating: 4.8,
      status: 'VERIFIED',
      notes: 'Fast check-in partner.',
      appliedAt: '2026-09-18T11:20:00.000Z',
    },
    {
      id: 'prov-pending-01',
      businessName: 'Zanskar Glacier Guides',
      ownerName: 'Stanzin Dorje',
      email: 'stanzin@zanskarguides.in',
      phone: '+91 94191 23456',
      location: 'Leh, Ladakh',
      category: 'High-Altitude Trekking',
      services: ['Chadar Frozen River Trek', 'Markha Valley Crossing'],
      description: 'Native Ladakhi expedition leaders operating high-pass trails.',
      documents: [
        { label: 'LAHD Tourism Permit', refNo: 'LEH-EXP-7712', verified: false },
        { label: 'GST Certificate', refNo: '01AAACZ1234F1Z5', verified: false },
      ],
      bankAccountSummary: 'SBI •••• 2290 (IFSC: SBIN0001365)',
      listingsCount: 1,
      bookingsCount: 0,
      revenue: 0,
      rating: 4.9,
      status: 'PENDING',
      notes: 'Awaiting final LAHD rescue-insurance certificate verification.',
      appliedAt: '2026-11-28T09:15:00.000Z',
    },
    {
      id: 'prov-pending-02',
      businessName: 'Parvati Valley High Camps',
      ownerName: 'Vikas Thakur',
      email: 'vikas@parvaticamps.com',
      phone: '+91 98055 77665',
      location: 'Chalal, Kasol',
      category: 'Eco Camps & Treks',
      services: ['Kheerganga Guided Trek', 'Chalal Riverside Domes'],
      description: 'Riverside geodesic camps and alpine ridge walks.',
      documents: [
        { label: 'Himachal Tourism Reg.', refNo: 'HP-KAS-3391', verified: false },
      ],
      bankAccountSummary: 'PNB •••• 6712 (IFSC: PUNB0198000)',
      listingsCount: 2,
      bookingsCount: 0,
      revenue: 0,
      rating: 4.6,
      status: 'PENDING',
      notes: 'Pending camp safety audit.',
      appliedAt: '2026-11-29T13:10:00.000Z',
    },
  ];

  const bookings: AdminBooking[] = [
    {
      id: 'bkg-101',
      bookingRef: 'TJ-RISHI-8921',
      customerName: 'Amit Sharma',
      customerEmail: 'amit@tripjugaadu.com',
      customerPhone: '+91 98765 43210',
      providerName: 'Tapovan Riverfront Hospitality',
      destination: 'Rishikesh',
      serviceTitle: 'Riverside Luxury Retreat & Glass Spa',
      serviceType: 'STAY',
      date: '2026-12-12',
      quantity: 2,
      basePrice: 12998,
      discount: 1000,
      taxes: 1560,
      platformFee: 390,
      totalAmount: 13948,
      paymentStatus: 'SUCCESS',
      bookingStatus: 'CONFIRMED',
      providerResponse: 'Confirmed balcony suites #104 & #105.',
      internalNotes: 'Early check-in requested.',
      timeline: [
        { timestamp: '2026-11-24T12:10:00.000Z', label: 'Customer created booking', actor: 'Amit Sharma' },
        { timestamp: '2026-11-24T12:12:00.000Z', label: 'Provider notified', actor: 'System' },
        { timestamp: '2026-11-24T12:14:00.000Z', label: 'Provider accepted availability', actor: 'Meenakshi Rawat' },
        { timestamp: '2026-11-24T12:15:00.000Z', label: 'Payment captured via Razorpay', actor: 'Razorpay Webhook' },
        { timestamp: '2026-11-24T12:15:30.000Z', label: 'Booking confirmed & voucher issued', actor: 'System' },
      ],
      createdAt: '2026-11-24T12:15:00.000Z',
    },
    {
      id: 'bkg-102',
      bookingRef: 'TJ-RAFT-4410',
      customerName: 'Priya Verma',
      customerEmail: 'priya.verma@example.com',
      customerPhone: '+91 98112 44012',
      providerName: 'Ganga White Water Expeditions',
      destination: 'Rishikesh',
      serviceTitle: 'White Water Rafting (Grade III & IV)',
      serviceType: 'ACTIVITY',
      date: '2026-12-13',
      quantity: 4,
      basePrice: 15996,
      discount: 1600,
      taxes: 720,
      platformFee: 450,
      totalAmount: 15566,
      paymentStatus: 'SUCCESS',
      bookingStatus: 'CONFIRMED',
      providerResponse: 'Assigned senior river safety lead Vikram.',
      internalNotes: 'Morning 08:00 AM batch.',
      timeline: [
        { timestamp: '2026-11-26T09:30:00.000Z', label: 'Customer created booking', actor: 'Priya Verma' },
        { timestamp: '2026-11-26T09:42:00.000Z', label: 'Provider accepted batch slots', actor: 'Vikram Negi' },
        { timestamp: '2026-11-26T09:45:00.000Z', label: 'Payment completed & confirmed', actor: 'Razorpay' },
      ],
      createdAt: '2026-11-26T09:45:00.000Z',
    },
    {
      id: 'bkg-103',
      bookingRef: 'TJ-PKG-5519',
      customerName: 'Arjun Seth',
      customerEmail: 'arjun.seth@example.com',
      customerPhone: '+91 97654 22109',
      providerName: 'Ganga White Water Expeditions',
      destination: 'Rishikesh',
      serviceTitle: 'Rishikesh Rafting, Bungee & Ganga Retreat (3D/2N)',
      serviceType: 'PACKAGE',
      date: '2026-12-21',
      quantity: 2,
      basePrice: 30598,
      discount: 0,
      taxes: 1530,
      platformFee: 600,
      totalAmount: 32728,
      paymentStatus: 'PENDING',
      bookingStatus: 'PROVIDER_PENDING',
      providerResponse: 'Awaiting bungee weight-band confirmation.',
      internalNotes: 'Follow up before 18:00 IST.',
      timeline: [
        { timestamp: '2026-11-30T14:20:00.000Z', label: 'Customer submitted package request', actor: 'Arjun Seth' },
        { timestamp: '2026-11-30T14:21:00.000Z', label: 'Provider notified for confirmation', actor: 'System' },
      ],
      createdAt: '2026-11-30T14:20:00.000Z',
    },
    {
      id: 'bkg-104',
      bookingRef: 'TJ-REF-2094',
      customerName: 'Priya Verma',
      customerEmail: 'priya.verma@example.com',
      customerPhone: '+91 98112 44012',
      providerName: 'Tapovan Riverfront Hospitality',
      destination: 'Manali',
      serviceTitle: 'Snow Pine Mountain Lodge & Hearth',
      serviceType: 'STAY',
      date: '2026-11-20',
      quantity: 1,
      basePrice: 4999,
      discount: 0,
      taxes: 600,
      platformFee: 150,
      totalAmount: 5749,
      paymentStatus: 'REFUNDED',
      bookingStatus: 'REFUNDED',
      providerResponse: 'Highway snow closure approved full refund.',
      internalNotes: 'Weather cancellation waiver applied.',
      timeline: [
        { timestamp: '2026-11-15T10:00:00.000Z', label: 'Booking confirmed', actor: 'System' },
        { timestamp: '2026-11-19T08:00:00.000Z', label: 'Cancellation requested (snowstorm)', actor: 'Priya Verma' },
        { timestamp: '2026-11-19T11:30:00.000Z', label: 'Refund issued by Finance', actor: 'finance@tripjugaadu.com' },
      ],
      createdAt: '2026-11-15T10:00:00.000Z',
    },
  ];

  const enquiries: AdminEnquiry[] = [
    {
      id: 'enq-01',
      enquiryRef: 'ENQ-2026-711',
      customerName: 'Siddharth Rao',
      customerEmail: 'siddharth@example.com',
      customerPhone: '+91 98201 33411',
      providerId: 'prov-01',
      providerName: 'Ganga White Water Expeditions',
      serviceTitle: 'Corporate Group Rafting + Riverside Camp (14 Pax)',
      destination: 'Rishikesh',
      requestedDate: '2026-12-27',
      guests: 14,
      requestedDetails: 'Need vegetarian buffet meals, life-vests for 2 kids (11 yrs), and bonfire setup.',
      providerResponse: 'Pending group boat allocation check.',
      responseDeadline: '2026-12-02T18:00:00.000Z',
      status: 'PROVIDER_PENDING',
      adminNotes: 'High-value group enquiry; reassign to prov-02 if unconfirmed by tomorrow.',
      createdAt: '2026-12-01T09:15:00.000Z',
    },
    {
      id: 'enq-02',
      enquiryRef: 'ENQ-2026-698',
      customerName: 'Meera Kapoor',
      customerEmail: 'meera@example.com',
      customerPhone: '+91 99100 55821',
      providerId: 'prov-02',
      providerName: 'Tapovan Riverfront Hospitality',
      serviceTitle: 'Glass Spa Suite + Sunrise Yoga Retreat',
      destination: 'Rishikesh',
      requestedDate: '2026-12-19',
      guests: 2,
      requestedDetails: 'Early 07:00 AM check-in from overnight Volvo bus.',
      providerResponse: 'Early check-in confirmed complimentary with heated pool access.',
      responseDeadline: '2026-12-01T20:00:00.000Z',
      status: 'ACCEPTED',
      adminNotes: 'Ready for payment link dispatch.',
      createdAt: '2026-11-30T11:30:00.000Z',
    },
  ];

  const payments: AdminPayment[] = [
    {
      id: 'pay-01',
      transactionId: 'pay_RZP99281729',
      bookingRef: 'TJ-RISHI-8921',
      customerName: 'Amit Sharma',
      amount: 13948,
      gateway: 'Razorpay',
      method: 'UPI (GPay)',
      commission: 1674,
      taxes: 1560,
      refundAmount: 0,
      status: 'SUCCESS',
      createdAt: '2026-11-24T12:15:00.000Z',
    },
    {
      id: 'pay-02',
      transactionId: 'pay_RZP88172651',
      bookingRef: 'TJ-RAFT-4410',
      customerName: 'Priya Verma',
      amount: 15566,
      gateway: 'Razorpay',
      method: 'Card (HDFC Visa)',
      commission: 2335,
      taxes: 720,
      refundAmount: 0,
      status: 'SUCCESS',
      createdAt: '2026-11-26T09:45:00.000Z',
    },
    {
      id: 'pay-03',
      transactionId: 'pay_RZP77120418',
      bookingRef: 'TJ-REF-2094',
      customerName: 'Priya Verma',
      amount: 5749,
      gateway: 'Razorpay',
      method: 'UPI',
      commission: 0,
      taxes: 600,
      refundAmount: 5749,
      status: 'REFUNDED',
      createdAt: '2026-11-15T10:00:00.000Z',
    },
  ];

  const payouts: AdminPayout[] = [
    {
      id: 'payout-01',
      providerId: 'prov-01',
      providerName: 'Ganga White Water Expeditions',
      grossAmount: 100000,
      commissionFee: 15000,
      refundDeduction: 2000,
      netPayable: 83000,
      transactionRef: 'UTR-HDFC-992101',
      status: 'PAID',
      periodLabel: 'Nov 16 – Nov 30, 2026',
      settledAt: '2026-12-01T09:00:00.000Z',
    },
    {
      id: 'payout-02',
      providerId: 'prov-02',
      providerName: 'Tapovan Riverfront Hospitality',
      grossAmount: 84500,
      commissionFee: 10140,
      refundDeduction: 5749,
      netPayable: 68611,
      transactionRef: 'PENDING-BATCH-DEC1',
      status: 'PENDING',
      periodLabel: 'Nov 16 – Nov 30, 2026',
    },
  ];

  const commissions: AdminCommissionRule[] = [
    {
      id: 'comm-global',
      scopeType: 'PLATFORM_DEFAULT',
      scopeLabel: 'Default Marketplace Platform Commission',
      commissionPct: 12,
      convenienceFeePct: 3,
      gstPct: 18,
      active: true,
      notes: 'Applied when no provider or activity override exists.',
    },
    {
      id: 'comm-water',
      scopeType: 'CATEGORY',
      scopeLabel: 'Water & Extreme Sports (Rafting, Bungee)',
      commissionPct: 15,
      convenienceFeePct: 3,
      gstPct: 18,
      active: true,
      notes: 'Includes mandatory operator safety verification coverage.',
    },
    {
      id: 'comm-stays',
      scopeType: 'CATEGORY',
      scopeLabel: 'Hotels, Resorts & Homestays',
      commissionPct: 12,
      convenienceFeePct: 2.5,
      gstPct: 12,
      active: true,
      notes: '12% hospitality GST slab under ₹7,500/night.',
    },
  ];

  const coupons: AdminCoupon[] = [
    {
      id: 'cpn-trip15',
      code: 'TRIP15',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      maxDiscount: 3000,
      minBookingValue: 5000,
      startDate: '2026-10-01',
      expiryDate: '2027-03-31',
      usageLimit: 500,
      perUserLimit: 2,
      timesUsed: 42,
      applicableDestinations: ['Rishikesh', 'Manali', 'Ladakh'],
      active: true,
    },
    {
      id: 'cpn-flat1000',
      code: 'HIMALAYA1000',
      discountType: 'FIXED',
      discountValue: 1000,
      maxDiscount: 1000,
      minBookingValue: 8000,
      startDate: '2026-11-01',
      expiryDate: '2027-01-31',
      usageLimit: 200,
      perUserLimit: 1,
      timesUsed: 18,
      applicableDestinations: ['Rishikesh', 'Kasol', 'Mussoorie'],
      active: true,
    },
  ];

  const reviews: AdminReview[] = [
    ...TRAVELER_REVIEWS.map((r) => ({
      id: r.id,
      authorName: r.name,
      destination: r.destination,
      serviceTitle: r.highlights?.[0] || `${r.destination} ${r.tripType}`,
      rating: r.rating,
      comment: r.review,
      status: 'APPROVED' as const,
      createdAt: '2026-11-22T10:00:00.000Z',
    })),
    {
      id: 'rev-pending-01',
      authorName: 'Rohan Malhotra',
      destination: 'Kasol',
      serviceTitle: 'Kasol Alpine Eco Camp & Bonfire',
      rating: 2,
      comment:
        'Great bonfire evening, though hot water pressure dropped in the morning rush around 7 AM.',
      reportReason: 'Awaiting operator maintenance follow-up (do not suppress valid feedback).',
      status: 'PENDING',
      createdAt: '2026-11-30T15:40:00.000Z',
    },
  ];

  const cms: AdminCmsConfig = {
    heroEyebrow: 'TripJugaadu Presents',
    heroTitle: 'Your Next Adventure Starts Here',
    heroSubtitle:
      'Discover places. Prepare better. Build your journey. Travel smarter across India.',
    heroCtaLabel: 'Explore India',
    heroCtaHref: '/explore',
    announcementBanner: {
      enabled: false,
      text: 'Winter Expedition Offer: Use TRIP15 for 15% off Himalayan stays & rafting.',
      linkHref: '/trip-builder',
      linkLabel: 'Plan Trip →',
      status: 'DRAFT',
    },
    sections: [
      { id: 'sec-dest', key: 'destinations', label: 'Where Will You Go Next?', visible: true, order: 1, status: 'PUBLISHED' },
      { id: 'sec-adv', key: 'adventures', label: 'Chase the Unexpected', visible: true, order: 2, status: 'PUBLISHED' },
      { id: 'sec-stays', key: 'stays', label: 'Stay Somewhere Worth Remembering', visible: true, order: 3, status: 'PUBLISHED' },
      { id: 'sec-exp', key: 'experiences', label: 'Go Beyond the Checklist', visible: true, order: 4, status: 'PUBLISHED' },
      { id: 'sec-rev', key: 'reviews', label: 'Real Trips. Real Stories.', visible: true, order: 5, status: 'PUBLISHED' },
    ],
    pages: [
      {
        id: 'pg-about',
        slug: '/explore',
        title: 'Explore Destinations Hub',
        seoTitle: 'Explore Top Travel Destinations in India | TripJugaadu',
        seoDescription: 'Handpicked Indian mountains, beaches, and adventure hubs.',
        summary: 'Main discovery hub covering Himachal, Uttarakhand, Ladakh, and Goa.',
        status: 'PUBLISHED',
        updatedAt: '2026-11-28',
      },
      {
        id: 'pg-safety',
        slug: '/safety',
        title: 'Safety & Adventure Protocols',
        seoTitle: 'Safety Standards | TripJugaadu',
        seoDescription: 'Certified gear, rescue insurance, and vetted adventure guides.',
        summary: 'Operational safety rules for high-altitude treks, bungee, and Grade IV rafting.',
        status: 'PUBLISHED',
        updatedAt: '2026-11-20',
      },
      {
        id: 'pg-cancel',
        slug: '/cancellation',
        title: 'Cancellation & Refund Policy',
        seoTitle: 'Cancellation Policy | TripJugaadu',
        seoDescription: 'Transparent customer refund slabs and weather waivers.',
        summary: '48-hour adventure window and 72-hour stay waiver policy.',
        status: 'PUBLISHED',
        updatedAt: '2026-11-18',
      },
    ],
  };

  const media: AdminMediaAsset[] = [
    ...DESTINATIONS.slice(0, 4).map((d, i) => ({
      id: `media-dest-${i + 1}`,
      title: `${d.name} Cover Photography`,
      url: d.image,
      type: 'IMAGE' as const,
      category: 'Destinations',
      dimensions: '1600×1000',
      uploadedAt: '2026-11-10',
    })),
    ...STAYS.slice(0, 3).map((s, i) => ({
      id: `media-stay-${i + 1}`,
      title: s.name,
      url: s.image,
      type: 'IMAGE' as const,
      category: 'Hotels & Stays',
      dimensions: '1280×860',
      uploadedAt: '2026-11-12',
    })),
  ];

  const support: AdminSupportTicket[] = [
    {
      id: 'tkt-01',
      ticketRef: 'SUP-4091',
      customerName: 'Amit Sharma',
      customerEmail: 'amit@tripjugaadu.com',
      bookingRef: 'TJ-RISHI-8921',
      category: 'BOOKING',
      priority: 'MEDIUM',
      assignedAdmin: 'support@tripjugaadu.com',
      messages: [
        {
          sender: 'Amit Sharma',
          body: 'Can we shift Dehradun airport pickup to 11:00 AM instead of 11:30 AM?',
          at: '2026-11-30T10:15:00.000Z',
        },
      ],
      internalNotes: 'Confirmed availability with Garhwal Mountain Transfers.',
      status: 'IN_PROGRESS',
      createdAt: '2026-11-30T10:15:00.000Z',
    },
  ];

  const notifications: AdminNotificationTemplate[] = [
    {
      id: 'tpl-booking-conf',
      eventKey: 'BOOKING_CONFIRMED',
      label: 'Booking Confirmation',
      channel: 'ALL',
      subject: 'Your TripJugaadu Pass {{booking_id}} is Confirmed',
      body: 'Hi {{customer_name}}, your reservation for {{destination}} on {{booking_date}} (Total {{amount}}) is confirmed.',
      active: true,
    },
    {
      id: 'tpl-provider-app',
      eventKey: 'PROVIDER_APPROVED',
      label: 'Provider Approved',
      channel: 'EMAIL',
      subject: 'Welcome to TripJugaadu Partner Network',
      body: 'Congratulations! Your operator profile for {{destination}} is now verified and active.',
      active: true,
    },
    {
      id: 'tpl-refund',
      eventKey: 'REFUND_ISSUED',
      label: 'Refund Processed',
      channel: 'ALL',
      subject: 'Refund Initiated for {{booking_id}}',
      body: 'Hi {{customer_name}}, a refund of {{amount}} for {{booking_id}} has been initiated to your original payment method.',
      active: true,
    },
  ];

  const staff: AdminStaffUser[] = [
    {
      id: 'adm-super-01',
      fullName: 'Amit Chauhan',
      email: 'admin@tripjugaadu.com',
      adminRole: 'SUPER_ADMIN',
      active: true,
      mfaEnabled: true,
      lastActiveAt: new Date().toISOString(),
    },
    {
      id: 'adm-ops-01',
      fullName: 'Rohan Mehta',
      email: 'ops@tripjugaadu.com',
      adminRole: 'OPERATIONS_ADMIN',
      active: true,
      mfaEnabled: false,
      lastActiveAt: '2026-11-30T17:10:00.000Z',
    },
    {
      id: 'adm-fin-01',
      fullName: 'Neha Bansal',
      email: 'finance@tripjugaadu.com',
      adminRole: 'FINANCE_ADMIN',
      active: true,
      mfaEnabled: true,
      lastActiveAt: '2026-11-30T15:30:00.000Z',
    },
    {
      id: 'adm-content-01',
      fullName: 'Kavya Nair',
      email: 'content@tripjugaadu.com',
      adminRole: 'CONTENT_ADMIN',
      active: true,
      mfaEnabled: false,
      lastActiveAt: '2026-11-29T19:00:00.000Z',
    },
    {
      id: 'adm-support-01',
      fullName: 'Arjun Joshi',
      email: 'support@tripjugaadu.com',
      adminRole: 'SUPPORT_ADMIN',
      active: true,
      mfaEnabled: false,
      lastActiveAt: '2026-12-01T08:40:00.000Z',
    },
  ];

  const auditLogs: AdminAuditLog[] = [
    {
      id: 'aud-init-01',
      actor: 'admin@tripjugaadu.com',
      actorRole: 'SUPER_ADMIN',
      action: 'PROVIDER_APPROVED',
      entity: 'providers',
      entityId: 'prov-01',
      oldValue: 'PENDING',
      newValue: 'VERIFIED',
      timestamp: '2026-11-28T10:15:00.000Z',
    },
    {
      id: 'aud-init-02',
      actor: 'finance@tripjugaadu.com',
      actorRole: 'FINANCE_ADMIN',
      action: 'PAYOUT_SETTLED',
      entity: 'payouts',
      entityId: 'payout-01',
      oldValue: 'PENDING',
      newValue: 'PAID (UTR-HDFC-992101)',
      timestamp: '2026-12-01T09:00:00.000Z',
    },
  ];

  const settings: AdminSystemSettings = {
    general: {
      siteName: 'TripJugaadu',
      supportEmail: 'concierge@tripjugaadu.com',
      supportPhone: '+91 98180 44210',
      address: 'Rajpur Road, Dehradun, Uttarakhand 248001',
      instagramUrl: 'https://instagram.com/tripjugaadu',
    },
    booking: {
      enquiryTimeoutHours: 12,
      autoCancelUnpaidMinutes: 45,
      freeCancellationWindowHours: 48,
    },
    payments: {
      defaultCurrency: 'INR',
      primaryGateway: 'Razorpay',
      platformCommissionPct: 12,
      convenienceFeePct: 3,
      gstPct: 12,
    },
    notifications: {
      emailEnabled: true,
      smsEnabled: true,
      whatsappEnabled: true,
    },
    seo: {
      globalTitle: 'TripJugaadu — Travel Smarter. Explore Deeper.',
      globalDescription: "Discover India's curated mountain stays, rafting adventures, and custom multi-city trips.",
      sitemapEnabled: true,
    },
    maintenance: {
      maintenanceMode: false,
      maintenanceMessage: 'Scheduled upgrades in progress. Existing trip vouchers remain accessible.',
    },
  };

  return {
    customers,
    providers,
    destinations,
    activities,
    hotels,
    packages,
    bookings,
    enquiries,
    payments,
    payouts,
    commissions,
    coupons,
    reviews,
    cms,
    media,
    support,
    notifications,
    staff,
    auditLogs,
    settings,
  };
}

export function getMarketplaceStore(): MarketplaceStoreState {
  if (globalForStore.__tjMarketplaceStore) {
    return globalForStore.__tjMarketplaceStore;
  }

  try {
    if (fs.existsSync(STATE_FILE_PATH)) {
      const raw = fs.readFileSync(STATE_FILE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as MarketplaceStoreState;
      if (parsed && Array.isArray(parsed.destinations) && parsed.cms) {
        globalForStore.__tjMarketplaceStore = parsed;
        return globalForStore.__tjMarketplaceStore;
      }
    }
  } catch {}

  const seeded = createInitialState();
  globalForStore.__tjMarketplaceStore = seeded;
  persistMarketplaceStore();
  return seeded;
}

export function persistMarketplaceStore() {
  if (!globalForStore.__tjMarketplaceStore) return;
  try {
    fs.writeFileSync(
      STATE_FILE_PATH,
      JSON.stringify(globalForStore.__tjMarketplaceStore),
      'utf8'
    );
  } catch {}
}

export function appendAuditLog(params: {
  actor: string;
  actorRole: string;
  action: string;
  entity: AdminResource | string;
  entityId: string;
  oldValue?: string;
  newValue?: string;
}) {
  const store = getMarketplaceStore();
  store.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor: params.actor,
    actorRole: params.actorRole,
    action: params.action,
    entity: params.entity,
    entityId: params.entityId,
    oldValue: params.oldValue,
    newValue: params.newValue,
    timestamp: new Date().toISOString(),
  });
  if (store.auditLogs.length > 250) {
    store.auditLogs.length = 250;
  }
  persistMarketplaceStore();
}

export function getAdminOverviewSnapshot() {
  const s = getMarketplaceStore();
  const grossRevenue = s.payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((acc, p) => acc + p.amount, 0);
  const platformCommission = s.payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((acc, p) => acc + p.commission, 0);
  const refundsTotal = s.payments.reduce((acc, p) => acc + p.refundAmount, 0);
  const providerPayoutsPaid = s.payouts
    .filter((p) => p.status === 'PAID')
    .reduce((acc, p) => acc + p.netPayable, 0);
  const providerPayoutsPending = s.payouts
    .filter((p) => p.status === 'PENDING' || p.status === 'PROCESSING')
    .reduce((acc, p) => acc + p.netPayable, 0);

  const revenueByDestination = s.destinations
    .filter((d) => d.status === 'PUBLISHED')
    .slice(0, 6)
    .map((dest) => {
      const destTotal = s.bookings
        .filter(
          (b) =>
            b.destination.toLowerCase().includes(dest.name.toLowerCase()) &&
            b.bookingStatus !== 'CANCELLED' &&
            b.bookingStatus !== 'REFUNDED'
        )
        .reduce((acc, b) => acc + b.totalAmount, 0);
      return {
        destination: dest.name,
        revenue: destTotal,
        bookings: s.bookings.filter((b) =>
          b.destination.toLowerCase().includes(dest.name.toLowerCase())
        ).length,
      };
    });

  return {
    kpis: {
      totalCustomers: s.customers.length,
      newCustomersThisMonth: s.customers.filter((c) => c.joinedAt >= '2026-11-01').length,
      totalProviders: s.providers.length,
      pendingProviders: s.providers.filter((p) => p.status === 'PENDING').length,
      verifiedProviders: s.providers.filter((p) => p.status === 'VERIFIED').length,
      totalBookings: s.bookings.length,
      pendingBookings: s.bookings.filter(
        (b) =>
          b.bookingStatus === 'PROVIDER_PENDING' ||
          b.bookingStatus === 'PAYMENT_PENDING' ||
          b.bookingStatus === 'ENQUIRY'
      ).length,
      confirmedBookings: s.bookings.filter((b) => b.bookingStatus === 'CONFIRMED').length,
      cancelledBookings: s.bookings.filter(
        (b) => b.bookingStatus === 'CANCELLED' || b.bookingStatus === 'REFUNDED'
      ).length,
      totalEnquiries: s.enquiries.length,
      pendingEnquiries: s.enquiries.filter(
        (e) => e.status === 'OPEN' || e.status === 'PROVIDER_PENDING'
      ).length,
      grossRevenue,
      platformCommission,
      providerPayoutsPaid,
      providerPayoutsPending,
      refundsTotal,
      upcomingTrips: s.bookings.filter(
        (b) => b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'ACCEPTED'
      ).length,
      pendingHotels: s.hotels.filter((h) => h.status === 'PENDING_APPROVAL').length,
      pendingReviews: s.reviews.filter((r) => r.status === 'PENDING' || r.status === 'REPORTED')
        .length,
    },
    charts: {
      monthlyTrend: [
        { label: 'Jul', revenue: 185000, bookings: 24, registrations: 14 },
        { label: 'Aug', revenue: 242000, bookings: 31, registrations: 19 },
        { label: 'Sep', revenue: 298000, bookings: 38, registrations: 26 },
        { label: 'Oct', revenue: 412000, bookings: 54, registrations: 39 },
        { label: 'Nov', revenue: 518000, bookings: 67, registrations: 48 },
        { label: 'Dec', revenue: grossRevenue + 120000, bookings: s.bookings.length + 12, registrations: s.customers.length + 8 },
      ],
      revenueByDestination,
      providerPerformance: s.providers.slice(0, 4).map((p) => ({
        name: p.businessName,
        revenue: p.revenue,
        rating: p.rating,
        status: p.status,
      })),
    },
    queues: {
      recentBookings: s.bookings.slice(0, 5),
      recentEnquiries: s.enquiries.slice(0, 5),
      pendingProviders: s.providers.filter((p) => p.status === 'PENDING'),
      pendingHotels: s.hotels.filter((h) => h.status === 'PENDING_APPROVAL'),
      recentPayments: s.payments.slice(0, 5),
      recentReviews: s.reviews.slice(0, 4),
    },
  };
}

export function getPublicCatalogSnapshot() {
  const s = getMarketplaceStore();
  return {
    destinations: s.destinations
      .filter((d) => d.status === 'PUBLISHED')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    activities: s.activities
      .filter((a) => a.status === 'PUBLISHED' && a.available)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    hotels: s.hotels.filter((h) => h.status === 'PUBLISHED' && h.available),
    packages: s.packages.filter((p) => p.status === 'PUBLISHED' && p.available),
    coupons: s.coupons.filter((c) => c.active),
    reviews: s.reviews.filter((r) => r.status === 'APPROVED'),
    cms: s.cms,
    settings: {
      siteName: s.settings.general.siteName,
      maintenanceMode: s.settings.maintenance.maintenanceMode,
      maintenanceMessage: s.settings.maintenance.maintenanceMessage,
      commissionPct: s.settings.payments.platformCommissionPct,
      convenienceFeePct: s.settings.payments.convenienceFeePct,
      gstPct: s.settings.payments.gstPct,
    },
  };
}
