'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { useTripCart } from './TripCartContext';
import {
  AccountActivityEntry,
  BookingRecord,
  CouponOffer,
  NotificationEntry,
  PaymentMethodEntry,
  ReviewContribution,
  SavedTripRecord,
  SecuritySessionEntry,
  SupportTicketEntry,
  WalletSummary,
  WalletTransactionEntry,
  WishlistEntry,
} from '@/lib/auth/types';
import { ADVENTURES, DESTINATIONS, EXPERIENCES, STAYS } from '@/lib/data';
import { ItemType, toCanonicalItemType } from '@/lib/tripCartTypes';

interface UserAccountState {
  trips: SavedTripRecord[];
  bookings: BookingRecord[];
  wishlist: WishlistEntry[];
  notifications: NotificationEntry[];
  paymentMethods: PaymentMethodEntry[];
  wallet: WalletSummary;
  transactions: WalletTransactionEntry[];
  reviews: ReviewContribution[];
  supportTickets: SupportTicketEntry[];
  activities: AccountActivityEntry[];
  sessions: SecuritySessionEntry[];
}

export const AVAILABLE_COUPONS: CouponOffer[] = [
  {
    code: 'TRIP100',
    title: '₹100 Instant Saver',
    discountLabel: '₹100 off',
    minBookingAmount: 1999,
    category: 'All stays & activities',
    expiresAt: '31 Dec 2026',
    terms: 'Valid once per booking on orders ₹1,999 or above.',
  },
  {
    code: 'TRIP15',
    title: 'Winter Mountain Trail Pass',
    discountLabel: '15% off (up to ₹3,000)',
    minBookingAmount: 5000,
    category: 'Adventures & multi-day stays',
    expiresAt: '31 Jan 2027',
    terms: 'Applicable on certified adventure batches and boutique mountain stays.',
  },
  {
    code: 'HIMALAYA500',
    title: 'Expedition Transfer Credit',
    discountLabel: '₹500 off',
    minBookingAmount: 6500,
    category: 'Packages & transport',
    expiresAt: '28 Feb 2027',
    terms: 'Valid on Rishikesh, Manali, Spiti, and Ladakh transfers.',
  },
];

interface AccountDataContextValue {
  isHydrated: boolean;
  trips: SavedTripRecord[];
  bookings: BookingRecord[];
  wishlist: WishlistEntry[];
  notifications: NotificationEntry[];
  paymentMethods: PaymentMethodEntry[];
  wallet: WalletSummary;
  transactions: WalletTransactionEntry[];
  coupons: CouponOffer[];
  reviews: ReviewContribution[];
  supportTickets: SupportTicketEntry[];
  activities: AccountActivityEntry[];
  sessions: SecuritySessionEntry[];
  unreadNotificationsCount: number;
  upcomingTrip: SavedTripRecord | null;
  duplicateTrip: (tripId: string) => SavedTripRecord | null;
  deleteTrip: (tripId: string) => void;
  createManualTrip: (input: {
    title: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelers: number;
  }) => SavedTripRecord;
  cancelBooking: (bookingId: string) => void;
  removeWishlistItem: (entryId: string) => void;
  addWishlistItem: (entry: WishlistEntry) => void;
  moveWishlistToTrip: (entry: WishlistEntry) => { success: boolean; message: string };
  isWishlisted: (entryId: string) => boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (
    entry: Omit<NotificationEntry, 'id' | 'createdAt' | 'read'>
  ) => void;
  addPaymentMethod: (input: {
    type: PaymentMethodEntry['type'];
    label: string;
    maskedDetail: string;
    provider: string;
    expiryOrMeta?: string;
  }) => void;
  removePaymentMethod: (id: string) => void;
  setDefaultPaymentMethod: (id: string) => void;
  topUpWallet: (amount: number) => void;
  addReview: (input: {
    destination: string;
    itemTitle: string;
    rating: number;
    comment: string;
  }) => void;
  updateReview: (id: string, rating: number, comment: string) => void;
  deleteReview: (id: string) => void;
  createSupportTicket: (input: {
    subject: string;
    category: string;
    bookingRef?: string;
    message: string;
  }) => SupportTicketEntry;
  revokeSession: (sessionId: string) => void;
  logActivity: (
    action: string,
    detail: string,
    category: AccountActivityEntry['category']
  ) => void;
}

const AccountDataContext = createContext<AccountDataContextValue | null>(null);

function detectCurrentSession(): SecuritySessionEntry {
  if (typeof navigator === 'undefined') {
    return {
      id: 'sess-current',
      browser: 'Web Browser',
      os: 'Desktop',
      location: 'India',
      lastActive: 'Active now',
      current: true,
    };
  }
  const ua = navigator.userAgent || '';
  const browser = ua.includes('Edg/')
    ? 'Edge'
    : ua.includes('Chrome/')
      ? 'Chrome'
      : ua.includes('Safari/')
        ? 'Safari'
        : ua.includes('Firefox/')
          ? 'Firefox'
          : 'Browser';
  const os = ua.includes('Windows')
    ? 'Windows'
    : ua.includes('Mac OS')
      ? 'macOS'
      : ua.includes('Android')
        ? 'Android'
        : ua.includes('iPhone') || ua.includes('iPad')
          ? 'iOS'
          : 'Linux';

  return {
    id: 'sess-current',
    browser,
    os,
    location: 'India',
    lastActive: 'Active now',
    current: true,
  };
}

function getSeedStateForUser(userId: string, fullName: string, createdAt: string): UserAccountState {
  const currentSession = detectCurrentSession();

  // Newly registered travellers start cleanly without fabricated trips, bookings, or wallet money.
  if (userId !== 'usr-amit-01') {
    return {
      trips: [],
      bookings: [],
      wishlist: [],
      notifications: [
        {
          id: `notif-welcome-${userId}`,
          kind: 'system',
          title: 'Welcome to TripJugaadu',
          message:
            'Explore destinations across India or start assembling your custom itinerary in Trip Builder.',
          createdAt: new Date().toISOString(),
          read: false,
          href: '/explore',
        },
      ],
      paymentMethods: [],
      wallet: {
        cashBalance: 0,
        promoBalance: 0,
        travelPoints: 0,
      },
      transactions: [],
      reviews: [],
      supportTickets: [],
      activities: [
        {
          id: `act-join-${userId}`,
          action: 'Account created',
          detail: 'Joined TripJugaadu Travel Command Center',
          category: 'profile',
          timestamp: createdAt || new Date().toISOString(),
        },
      ],
      sessions: [currentSession],
    };
  }

  return {
    trips: [
      {
        id: 'trip-rishi-01',
        title: 'Rishikesh River & Ridge Escape',
        destination: 'Rishikesh, Uttarakhand',
        destinationId: 'rishikesh',
        coverImage: DESTINATIONS[2].image,
        startDate: '2026-12-12',
        endDate: '2026-12-15',
        daysCount: 4,
        travelers: 2,
        estimatedCost: 22197,
        status: 'Upcoming',
        activitiesCount: 3,
        updatedAt: '2026-11-28T10:30:00.000Z',
        items: [
          {
            id: 'stay-riverside-retreat',
            title: 'Riverside Luxury Retreat & Glass Spa',
            city: 'Rishikesh',
            type: 'stay',
            price: 12998,
            dayNumber: 1,
          },
          {
            id: 'adv-rafting',
            title: 'White Water Rafting (Grade III & IV)',
            city: 'Rishikesh',
            type: 'adventure',
            price: 3999,
            dayNumber: 2,
          },
          {
            id: 'adv-bungee',
            title: 'Mohanchatti Bungee Jumping (83m)',
            city: 'Rishikesh',
            type: 'adventure',
            price: 5200,
            dayNumber: 3,
          },
        ],
      },
      {
        id: 'trip-manali-02',
        title: 'Manali Pine & Pass Trail',
        destination: 'Manali, Himachal',
        destinationId: 'manali',
        coverImage: DESTINATIONS[3].image,
        startDate: '2027-01-18',
        endDate: '2027-01-22',
        daysCount: 5,
        travelers: 4,
        estimatedCost: 28496,
        status: 'Planned',
        activitiesCount: 2,
        updatedAt: '2026-11-26T16:15:00.000Z',
        items: [
          {
            id: 'stay-mountain-lodge',
            title: 'Snow Pine Mountain Lodge & Hearth',
            city: 'Manali',
            type: 'stay',
            price: 19996,
            dayNumber: 1,
          },
          {
            id: 'adv-trekking',
            title: 'Hampta Pass Trekking',
            city: 'Manali',
            type: 'adventure',
            price: 8500,
            dayNumber: 2,
          },
        ],
      },
      {
        id: 'trip-goa-03',
        title: 'Assagao Heritage & Reef Weekend',
        destination: 'Goa, Western India',
        destinationId: 'goa',
        coverImage: DESTINATIONS[5].image,
        startDate: '2026-10-04',
        endDate: '2026-10-07',
        daysCount: 4,
        travelers: 2,
        estimatedCost: 32100,
        status: 'Completed',
        activitiesCount: 2,
        updatedAt: '2026-10-08T09:00:00.000Z',
        items: [
          {
            id: 'stay-heritage-villa',
            title: 'Portuguese Heritage Villa & Courtyard',
            city: 'Goa',
            type: 'stay',
            price: 27600,
            dayNumber: 1,
          },
          {
            id: 'adv-scuba',
            title: 'Scuba Diving at Grande Island',
            city: 'Goa',
            type: 'adventure',
            price: 4500,
            dayNumber: 2,
          },
        ],
      },
    ],
    bookings: [
      {
        id: 'bkg-101',
        tripId: 'trip-rishi-01',
        bookingRef: 'TJ-RISHI-8921',
        category: 'stays',
        title: 'Riverside Luxury Retreat & Glass Spa (2 Nights)',
        providerName: 'Tapovan Riverfront Hospitality',
        providerPhone: '+91 98180 44210',
        providerEmail: 'concierge@riversiderishikesh.in',
        destination: 'Tapovan, Rishikesh',
        destinationId: 'rishikesh',
        coverImage: STAYS[0].image,
        dateLabel: '12 Dec – 14 Dec 2026',
        timeLabel: 'Check-in 01:00 PM',
        travelers: 2,
        amount: 12998,
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
        cancellationPolicy: 'Free cancellation up to 48 hours before check-in (10 Dec 2026).',
        invoiceNumber: 'INV-TJ-2026-8921',
        travellerName: fullName,
        meetingPoint: 'Tapovan Lakshman Jhula Bypass, Rishikesh',
        instructions: [
          'Carry original government photo ID (Aadhaar / Passport) for check-in.',
          'Early river deck meditation starts at 06:30 AM daily.',
          'Complimentary heated shuttle from Dehradun Airport on request.',
        ],
        createdAt: '2026-11-24T12:15:00.000Z',
      },
      {
        id: 'bkg-102',
        tripId: 'trip-rishi-01',
        bookingRef: 'TJ-RAFT-4410',
        category: 'adventures',
        title: 'White Water Rafting (Shivpuri 16km)',
        providerName: 'Himalaya Expeditions Certified Guides',
        providerPhone: '+91 98180 77102',
        providerEmail: 'ops@himalayaexpeditions.com',
        destination: 'Shivpuri, Rishikesh',
        destinationId: 'rishikesh',
        coverImage: ADVENTURES[0].image,
        dateLabel: '13 Dec 2026',
        timeLabel: '08:00 AM Batch',
        travelers: 2,
        amount: 3999,
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
        cancellationPolicy: '100% refundable on weather hold or cancellation 24h prior.',
        invoiceNumber: 'INV-TJ-2026-4410',
        travellerName: fullName,
        meetingPoint: 'Shivpuri Rafting Put-In Point Gate 2',
        instructions: [
          'Arrive 20 minutes early for helmet, life jacket & safety briefing.',
          'Wear quick-dry sportswear and secure strap sandals.',
          'Avoid heavy meals 90 minutes before entering the rapids.',
        ],
        createdAt: '2026-11-24T12:18:00.000Z',
      },
      {
        id: 'bkg-103',
        tripId: 'trip-rishi-01',
        bookingRef: 'TJ-YOGA-2190',
        category: 'activities',
        title: 'Riverside Yoga & Tibetan Sound Healing',
        providerName: 'Parmarth Sadhana Studio',
        providerPhone: '+91 98180 11904',
        providerEmail: 'studio@parmarthsadhana.in',
        destination: 'Rishikesh, Uttarakhand',
        destinationId: 'rishikesh',
        coverImage: EXPERIENCES[3].image,
        dateLabel: '14 Dec 2026',
        timeLabel: '06:30 AM Sunrise',
        travelers: 2,
        amount: 2499,
        paymentStatus: 'Pending',
        bookingStatus: 'Pending',
        cancellationPolicy: 'Pay at check-in or cancel free up to 12 hours before sunrise batch.',
        invoiceNumber: 'INV-TJ-2026-2190',
        travellerName: fullName,
        meetingPoint: 'Ram Jhula East Bank Stone Courtyard',
        instructions: [
          'Mats and cushions provided at the ghat pavilion.',
          'Keep footwear in the cloak locker near East Gate.',
        ],
        createdAt: '2026-11-27T09:40:00.000Z',
      },
      {
        id: 'bkg-104',
        tripId: 'trip-rishi-01',
        bookingRef: 'TJ-TRNS-6120',
        category: 'transport',
        title: 'Dehradun Airport ↔ Tapovan Private SUV Transfer',
        providerName: 'Garhwal Mountain Transfers',
        providerPhone: '+91 97560 88201',
        providerEmail: 'dispatch@garhwaltransfers.in',
        destination: 'Jolly Grant → Rishikesh',
        destinationId: 'rishikesh',
        coverImage: DESTINATIONS[2].image,
        dateLabel: '12 Dec 2026',
        timeLabel: '11:30 AM Arrival',
        travelers: 2,
        amount: 1450,
        paymentStatus: 'Paid',
        bookingStatus: 'Upcoming',
        cancellationPolicy: 'Free driver reschedule up to 6 hours before flight landing.',
        invoiceNumber: 'INV-TJ-2026-6120',
        travellerName: fullName,
        meetingPoint: 'Jolly Grant Airport Terminal Exit Bay 3',
        instructions: [
          'Driver details & vehicle registration shared 6 hours prior to pickup.',
          'Includes expressway toll & Tapovan hill-climb permit.',
        ],
        createdAt: '2026-11-28T08:15:00.000Z',
      },
    ],
    wishlist: [
      {
        id: 'wish-ladakh',
        slug: 'ladakh',
        type: 'destination',
        title: 'Ladakh High Passes',
        location: 'Leh & Pangong, Ladakh',
        rating: '4.9',
        startingPrice: '₹8,499',
        image: DESTINATIONS[4].image,
        href: '/destination/ladakh',
      },
      {
        id: 'wish-pangong',
        slug: 'pangong-stargazer',
        type: 'stay',
        title: 'Pangong Tso Stargazer Glamping Domes',
        location: 'Spangmik, Ladakh',
        rating: '4.9',
        startingPrice: '₹4,200/night',
        image: STAYS[4].image,
        href: '/stay/pangong-stargazer',
      },
      {
        id: 'wish-paragliding',
        slug: 'paragliding',
        type: 'adventure',
        title: 'Tandem Paragliding',
        location: 'Bir Billing, Himachal',
        rating: '4.9',
        startingPrice: '₹3,200',
        image: ADVENTURES[3].image,
        href: '/adventure/paragliding',
      },
      {
        id: 'wish-food',
        slug: 'local-food',
        type: 'experience',
        title: 'Varanasi Street Food & Chaat Crawl',
        location: 'Varanasi, Uttar Pradesh',
        rating: '4.9',
        startingPrice: '₹1,999',
        image: EXPERIENCES[0].image,
        href: '/experience/local-food',
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        kind: 'booking_confirmed',
        title: 'Booking Confirmed: TJ-RISHI-8921',
        message:
          'Tapovan Riverfront Hospitality confirmed your 2-night check-in starting 12 Dec 2026.',
        createdAt: '2026-11-28T11:20:00.000Z',
        read: false,
        href: '/bookings/bkg-101',
      },
      {
        id: 'notif-2',
        kind: 'trip_reminder',
        title: 'Upcoming Trip Reminder',
        message:
          'Complete your medical fitness declaration before the 08:00 AM Shivpuri rafting batch.',
        createdAt: '2026-11-28T09:10:00.000Z',
        read: false,
        href: '/trips/trip-rishi-01',
      },
      {
        id: 'notif-3',
        kind: 'provider_response',
        title: 'Message from Himalaya Expeditions',
        message:
          'Dry bags and GoPro chest mounts are available at Gate 2 check-in counter.',
        createdAt: '2026-11-27T17:45:00.000Z',
        read: false,
        href: '/bookings/bkg-102',
      },
      {
        id: 'notif-4',
        kind: 'payment_success',
        title: 'Payment Captured — ₹1,450',
        message:
          'Airport transfer receipt for TJ-TRNS-6120 is ready in your digital ticket vault.',
        createdAt: '2026-11-26T14:00:00.000Z',
        read: true,
        href: '/bookings/bkg-104',
      },
      {
        id: 'notif-5',
        kind: 'new_offer',
        title: 'Winter Mountain Trail Pass',
        message:
          'Use code TRIP15 in Trip Builder for 15% off winter adventures (up to ₹3,000).',
        createdAt: '2026-11-24T08:00:00.000Z',
        read: true,
        href: '/trip-builder',
      },
    ],
    paymentMethods: [
      {
        id: 'pm-card-1',
        type: 'card',
        label: 'HDFC Regalia Visa',
        maskedDetail: 'Visa •••• 4821',
        provider: 'Visa',
        expiryOrMeta: 'Exp 08/29',
        isDefault: true,
      },
      {
        id: 'pm-upi-1',
        type: 'upi',
        label: 'Primary UPI ID',
        maskedDetail: 'amit.sharma@okicici',
        provider: 'Google Pay UPI',
        expiryOrMeta: 'Instant Auto-Verify',
        isDefault: false,
      },
    ],
    wallet: {
      cashBalance: 1950,
      promoBalance: 500,
      travelPoints: 1240,
    },
    transactions: [
      {
        id: 'txn-1',
        kind: 'booking_payment',
        description: 'Riverside Luxury Retreat & Glass Spa (TJ-RISHI-8921)',
        amount: 12998,
        direction: 'debit',
        status: 'Completed',
        invoiceRef: 'INV-TJ-2026-8921',
        createdAt: '2026-11-24T12:15:00.000Z',
      },
      {
        id: 'txn-2',
        kind: 'booking_payment',
        description: 'White Water Rafting 16km (TJ-RAFT-4410)',
        amount: 3999,
        direction: 'debit',
        status: 'Completed',
        invoiceRef: 'INV-TJ-2026-4410',
        createdAt: '2026-11-24T12:18:00.000Z',
      },
      {
        id: 'txn-3',
        kind: 'promo_credit',
        description: 'Goa Reef Weekend Cashback Bonus',
        amount: 500,
        direction: 'credit',
        status: 'Completed',
        invoiceRef: 'CR-TJ-2026-1092',
        createdAt: '2026-10-08T10:00:00.000Z',
      },
      {
        id: 'txn-4',
        kind: 'wallet_credit',
        description: 'Wallet Top-Up via UPI',
        amount: 2000,
        direction: 'credit',
        status: 'Completed',
        invoiceRef: 'WL-TJ-2026-0814',
        createdAt: '2026-10-02T16:30:00.000Z',
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        destination: 'Goa, Western India',
        itemTitle: 'Portuguese Heritage Villa & Courtyard',
        rating: 5,
        comment:
          'Quiet Assagao lanes, spotless plunge pool, and our host arranged early-morning Grande Island scuba pickup without any follow-up.',
        date: '09 Oct 2026',
        photos: [STAYS[2].image, ADVENTURES[4].image],
        helpfulVotes: 14,
      },
      {
        id: 'rev-2',
        destination: 'Rishikesh, Uttarakhand',
        itemTitle: 'White Water Rafting (Grade III & IV)',
        rating: 5,
        comment:
          'Safety briefing at Shivpuri Gate 2 was thorough, helmets and dry bags were well-maintained, and the guide paced Roller Coaster rapid cleanly.',
        date: '19 Sep 2026',
        photos: [ADVENTURES[0].image],
        helpfulVotes: 9,
      },
    ],
    supportTickets: [
      {
        id: 'SUP-4018',
        subject: 'Early airport shuttle pickup confirmation',
        category: 'Booking issue',
        bookingRef: 'TJ-TRNS-6120',
        status: 'Waiting',
        updatedAt: '2026-11-28T15:20:00.000Z',
        lastMessage:
          'Operator confirmed SUV dispatch; driver contact number will be shared 6 hours before flight landing.',
      },
    ],
    activities: [
      {
        id: 'act-1',
        action: 'Booking confirmed',
        detail: 'Jolly Grant → Tapovan Airport SUV (TJ-TRNS-6120)',
        category: 'payment',
        timestamp: '2026-11-28T08:15:00.000Z',
      },
      {
        id: 'act-2',
        action: 'Added to wishlist',
        detail: 'Tandem Paragliding · Bir Billing',
        category: 'wishlist',
        timestamp: '2026-11-26T18:10:00.000Z',
      },
      {
        id: 'act-3',
        action: 'Trip updated',
        detail: 'Rishikesh River & Ridge Escape (4 days)',
        category: 'trip',
        timestamp: '2026-11-24T12:20:00.000Z',
      },
      {
        id: 'act-4',
        action: 'Review published',
        detail: 'Portuguese Heritage Villa & Courtyard · Goa',
        category: 'review',
        timestamp: '2026-10-09T11:05:00.000Z',
      },
    ],
    sessions: [
      currentSession,
      {
        id: 'sess-mobile-safari',
        browser: 'Safari Mobile',
        os: 'iOS',
        location: 'New Delhi, India',
        lastActive: '2 days ago',
        current: false,
      },
    ],
  };
}

function parsePriceNumber(priceStr: string): number {
  const digits = priceStr.replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 2500;
}

export function AccountDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { latestBooking, addToTrip } = useTripCart();
  const [isHydrated, setIsHydrated] = useState(false);
  const [state, setState] = useState<UserAccountState>({
    trips: [],
    bookings: [],
    wishlist: [],
    notifications: [],
    paymentMethods: [],
    wallet: { cashBalance: 0, promoBalance: 0, travelPoints: 0 },
    transactions: [],
    reviews: [],
    supportTickets: [],
    activities: [],
    sessions: [],
  });

  useEffect(() => {
    if (!user) {
      setState({
        trips: [],
        bookings: [],
        wishlist: [],
        notifications: [],
        paymentMethods: [],
        wallet: { cashBalance: 0, promoBalance: 0, travelPoints: 0 },
        transactions: [],
        reviews: [],
        supportTickets: [],
        activities: [],
        sessions: [],
      });
      setIsHydrated(true);
      return;
    }

    const storageKeyV2 = `tj_account_workspace_v2_${user.id}`;
    const storageKeyV1 = `tj_account_workspace_v1_${user.id}`;
    const defaults = getSeedStateForUser(user.id, user.fullName, user.createdAt);

    try {
      const savedV2 = localStorage.getItem(storageKeyV2);
      if (savedV2) {
        const parsed = JSON.parse(savedV2) as Partial<UserAccountState>;
        setState({ ...defaults, ...parsed });
        setIsHydrated(true);
        return;
      }

      const savedV1 = localStorage.getItem(storageKeyV1);
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1) as Partial<UserAccountState>;
        const merged = { ...defaults, ...parsedV1 };
        setState(merged);
        localStorage.setItem(storageKeyV2, JSON.stringify(merged));
        setIsHydrated(true);
        return;
      }
    } catch {}

    setState(defaults);
    try {
      localStorage.setItem(storageKeyV2, JSON.stringify(defaults));
    } catch {}
    setIsHydrated(true);
  }, [user]);

  const persist = useCallback(
    (next: UserAccountState) => {
      setState(next);
      if (user) {
        try {
          localStorage.setItem(
            `tj_account_workspace_v2_${user.id}`,
            JSON.stringify(next)
          );
        } catch {}
      }
    },
    [user]
  );

  // Sync newly completed Checkout bookings into user's Bookings, Transactions, Activity & Notifications
  useEffect(() => {
    if (!user || !latestBooking) return;
    setState((prev) => {
      if (prev.bookings.some((b) => b.bookingRef === latestBooking.bookingId)) {
        return prev;
      }
      const primaryCity = latestBooking.cityGroups[0]?.city || 'Rishikesh';
      const firstItem = latestBooking.cityGroups[0]?.items[0];
      const newBooking: BookingRecord = {
        id: `bkg-${latestBooking.bookingId}`,
        bookingRef: latestBooking.bookingId,
        category: firstItem?.item.type === 'stay' ? 'stays' : 'adventures',
        title:
          latestBooking.totalItems > 1
            ? `${primaryCity} Multi-Stop Trip (${latestBooking.totalItems} items)`
            : firstItem?.item.title || `${primaryCity} Trip`,
        providerName: 'TripJugaadu Verified Partners',
        providerPhone: '+91 98180 44210',
        providerEmail: 'concierge@tripjugaadu.com',
        destination: primaryCity,
        destinationId: primaryCity.toLowerCase().replace(/\s+/g, '-'),
        coverImage: firstItem?.item.image || DESTINATIONS[2].image,
        dateLabel: firstItem?.startDate || 'Upcoming Dates',
        timeLabel: firstItem?.timeSlot || 'Confirmed Slot',
        travelers: firstItem?.guests || 2,
        amount: latestBooking.grandTotal,
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
        cancellationPolicy: 'Free cancellation up to 48 hours prior to trip start.',
        invoiceNumber: `INV-${latestBooking.bookingId}`,
        travellerName: latestBooking.customer.fullName || user.fullName,
        meetingPoint: `${primaryCity} Partner Check-in Desk`,
        instructions: [
          'Present this TripJugaadu digital voucher ref ID upon arrival.',
          'Carry valid government-issued photo identification.',
        ],
        createdAt: latestBooking.createdAt,
      };

      const newNotif: NotificationEntry = {
        id: `notif-${latestBooking.bookingId}`,
        kind: 'booking_confirmed',
        title: `Booking Confirmed: ${latestBooking.bookingId}`,
        message: `Your ₹${latestBooking.grandTotal.toLocaleString('en-IN')} reservation for ${primaryCity} is confirmed.`,
        createdAt: latestBooking.createdAt,
        read: false,
        href: `/bookings/${newBooking.id}`,
      };

      const newTxn: WalletTransactionEntry = {
        id: `txn-${latestBooking.bookingId}`,
        kind: 'booking_payment',
        description: `${newBooking.title} (${latestBooking.bookingId})`,
        amount: latestBooking.grandTotal,
        direction: 'debit',
        status: 'Completed',
        invoiceRef: `INV-${latestBooking.bookingId}`,
        createdAt: latestBooking.createdAt,
      };

      const newActivity: AccountActivityEntry = {
        id: `act-${latestBooking.bookingId}`,
        action: 'Payment completed',
        detail: `${newBooking.title} · ₹${latestBooking.grandTotal.toLocaleString('en-IN')}`,
        category: 'payment',
        timestamp: latestBooking.createdAt,
      };

      const earnedPoints = Math.floor(latestBooking.grandTotal / 100);

      const updated: UserAccountState = {
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        notifications: [newNotif, ...prev.notifications],
        transactions: [newTxn, ...prev.transactions],
        activities: [newActivity, ...prev.activities],
        wallet: {
          ...prev.wallet,
          travelPoints: prev.wallet.travelPoints + earnedPoints,
        },
      };

      try {
        localStorage.setItem(
          `tj_account_workspace_v2_${user.id}`,
          JSON.stringify(updated)
        );
      } catch {}
      return updated;
    });
  }, [user, latestBooking]);

  const logActivity = useCallback(
    (action: string, detail: string, category: AccountActivityEntry['category']) => {
      const entry: AccountActivityEntry = {
        id: `act-${Date.now()}`,
        action,
        detail,
        category,
        timestamp: new Date().toISOString(),
      };
      persist({ ...state, activities: [entry, ...state.activities].slice(0, 40) });
    },
    [state, persist]
  );

  const duplicateTrip = useCallback(
    (tripId: string): SavedTripRecord | null => {
      const source = state.trips.find((t) => t.id === tripId);
      if (!source) return null;
      const copy: SavedTripRecord = {
        ...source,
        id: `trip-${Date.now()}`,
        title: `${source.title} (Copy)`,
        status: 'Draft',
        updatedAt: new Date().toISOString(),
      };
      persist({
        ...state,
        trips: [copy, ...state.trips],
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Trip duplicated',
            detail: copy.title,
            category: 'trip',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
      return copy;
    },
    [state, persist]
  );

  const deleteTrip = useCallback(
    (tripId: string) => {
      const removed = state.trips.find((t) => t.id === tripId);
      persist({
        ...state,
        trips: state.trips.filter((t) => t.id !== tripId),
        activities: removed
          ? [
              {
                id: `act-${Date.now()}`,
                action: 'Trip removed',
                detail: removed.title,
                category: 'trip',
                timestamp: new Date().toISOString(),
              },
              ...state.activities,
            ]
          : state.activities,
      });
    },
    [state, persist]
  );

  const createManualTrip = useCallback(
    (input: {
      title: string;
      destination: string;
      startDate: string;
      endDate: string;
      travelers: number;
    }): SavedTripRecord => {
      const matchedDest = DESTINATIONS.find((d) =>
        input.destination.toLowerCase().includes(d.name.toLowerCase())
      );
      const start = new Date(`${input.startDate}T00:00:00`);
      const end = new Date(`${input.endDate}T00:00:00`);
      const computedDays =
        !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())
          ? Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1)
          : 4;

      const created: SavedTripRecord = {
        id: `trip-${Date.now()}`,
        title: input.title.trim() || `${input.destination} Custom Plan`,
        destination: input.destination.trim() || 'Rishikesh, Uttarakhand',
        destinationId: matchedDest?.id || 'rishikesh',
        coverImage: matchedDest?.image || DESTINATIONS[2].image,
        startDate: input.startDate || '2026-12-20',
        endDate: input.endDate || '2026-12-23',
        daysCount: computedDays,
        travelers: Math.max(1, input.travelers || 2),
        estimatedCost: 0,
        status: 'Draft',
        activitiesCount: 0,
        items: [],
        updatedAt: new Date().toISOString(),
      };
      persist({
        ...state,
        trips: [created, ...state.trips],
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Trip created',
            detail: `${created.title} (${created.destination})`,
            category: 'trip',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
      return created;
    },
    [state, persist]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      const target = state.bookings.find((b) => b.id === bookingId);
      const nextBookings = state.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              bookingStatus: 'Cancelled' as const,
              paymentStatus:
                b.paymentStatus === 'Paid' ? ('Refunded' as const) : b.paymentStatus,
            }
          : b
      );
      const nextNotifs = target
        ? [
            {
              id: `notif-cancel-${Date.now()}`,
              kind: 'booking_cancelled' as const,
              title: `Cancelled: ${target.bookingRef}`,
              message: `${target.title} has been cancelled${
                target.paymentStatus === 'Paid' ? ' and refund initiated to TripJugaadu Wallet' : ''
              }.`,
              createdAt: new Date().toISOString(),
              read: false,
              href: `/bookings/${target.id}`,
            },
            ...state.notifications,
          ]
        : state.notifications;

      const refundAmount = target && target.paymentStatus === 'Paid' ? target.amount : 0;
      const nextTxns =
        target && refundAmount > 0
          ? [
              {
                id: `txn-ref-${Date.now()}`,
                kind: 'refund' as const,
                description: `Refund for ${target.bookingRef}`,
                amount: refundAmount,
                direction: 'credit' as const,
                status: 'Refunded' as const,
                invoiceRef: `RF-${target.bookingRef}`,
                createdAt: new Date().toISOString(),
              },
              ...state.transactions,
            ]
          : state.transactions;

      persist({
        ...state,
        bookings: nextBookings,
        notifications: nextNotifs,
        transactions: nextTxns,
        wallet:
          refundAmount > 0
            ? { ...state.wallet, cashBalance: state.wallet.cashBalance + refundAmount }
            : state.wallet,
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                action: 'Booking cancelled',
                detail: `${target.bookingRef} · ${target.title}`,
                category: 'payment',
                timestamp: new Date().toISOString(),
              },
              ...state.activities,
            ]
          : state.activities,
      });
    },
    [state, persist]
  );

  const removeWishlistItem = useCallback(
    (entryId: string) => {
      persist({
        ...state,
        wishlist: state.wishlist.filter((w) => w.id !== entryId && w.slug !== entryId),
      });
    },
    [state, persist]
  );

  const addWishlistItem = useCallback(
    (entry: WishlistEntry) => {
      if (state.wishlist.some((w) => w.id === entry.id || w.slug === entry.slug)) {
        return;
      }
      persist({
        ...state,
        wishlist: [entry, ...state.wishlist],
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Added to wishlist',
            detail: `${entry.title} · ${entry.location}`,
            category: 'wishlist',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
    },
    [state, persist]
  );

  const moveWishlistToTrip = useCallback(
    (entry: WishlistEntry) => {
      const city = entry.location.split(',')[0]?.trim() || 'Rishikesh';
      const itemTypeLower: ItemType =
        entry.type === 'stay'
          ? 'stay'
          : entry.type === 'adventure'
            ? 'adventure'
            : entry.type === 'destination'
              ? 'package'
              : 'experience';
      const res = addToTrip({
        id: entry.slug || entry.id,
        type: itemTypeLower,
        itemType: toCanonicalItemType(itemTypeLower),
        title: entry.title,
        city,
        destinationId: city.toLowerCase().replace(/\s+/g, '-'),
        price: parsePriceNumber(entry.startingPrice),
        priceUnit: itemTypeLower === 'stay' ? 'per night' : 'per person',
        maxGuests: 6,
        image: entry.image,
      });

      if (res.success) {
        logActivity('Moved wishlist item to Trip Builder', entry.title, 'trip');
      }
      return { success: res.success, message: res.message };
    },
    [addToTrip, logActivity]
  );

  const isWishlisted = useCallback(
    (entryId: string) =>
      state.wishlist.some((w) => w.id === entryId || w.slug === entryId),
    [state.wishlist]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persist({
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      });
    },
    [state, persist]
  );

  const markAllNotificationsRead = useCallback(() => {
    persist({
      ...state,
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    });
  }, [state, persist]);

  const pushNotification = useCallback(
    (entry: Omit<NotificationEntry, 'id' | 'createdAt' | 'read'>) => {
      const next: NotificationEntry = {
        ...entry,
        id: `notif-${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      persist({ ...state, notifications: [next, ...state.notifications] });
    },
    [state, persist]
  );

  const addPaymentMethod = useCallback(
    (input: {
      type: PaymentMethodEntry['type'];
      label: string;
      maskedDetail: string;
      provider: string;
      expiryOrMeta?: string;
    }) => {
      const nextMethod: PaymentMethodEntry = {
        id: `pm-${Date.now()}`,
        ...input,
        isDefault: state.paymentMethods.length === 0,
      };
      persist({
        ...state,
        paymentMethods: [nextMethod, ...state.paymentMethods],
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Payment method added',
            detail: `${input.label} (${input.maskedDetail})`,
            category: 'payment',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
    },
    [state, persist]
  );

  const removePaymentMethod = useCallback(
    (id: string) => {
      const remaining = state.paymentMethods.filter((m) => m.id !== id);
      if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      persist({ ...state, paymentMethods: remaining });
    },
    [state, persist]
  );

  const setDefaultPaymentMethod = useCallback(
    (id: string) => {
      persist({
        ...state,
        paymentMethods: state.paymentMethods.map((m) => ({
          ...m,
          isDefault: m.id === id,
        })),
      });
    },
    [state, persist]
  );

  const topUpWallet = useCallback(
    (amount: number) => {
      const clean = Math.max(100, Math.min(50000, Math.round(amount)));
      const txn: WalletTransactionEntry = {
        id: `txn-topup-${Date.now()}`,
        kind: 'wallet_credit',
        description: 'TripJugaadu Wallet Top-Up',
        amount: clean,
        direction: 'credit',
        status: 'Completed',
        invoiceRef: `WL-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toISOString(),
      };
      persist({
        ...state,
        wallet: {
          ...state.wallet,
          cashBalance: state.wallet.cashBalance + clean,
        },
        transactions: [txn, ...state.transactions],
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Wallet top-up completed',
            detail: `Added ₹${clean.toLocaleString('en-IN')} to TripJugaadu Wallet`,
            category: 'payment',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
    },
    [state, persist]
  );

  const addReview = useCallback(
    (input: { destination: string; itemTitle: string; rating: number; comment: string }) => {
      const created: ReviewContribution = {
        id: `rev-${Date.now()}`,
        destination: input.destination,
        itemTitle: input.itemTitle,
        rating: Math.max(1, Math.min(5, input.rating)),
        comment: input.comment.trim(),
        date: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        photos: [],
        helpfulVotes: 0,
      };
      persist({
        ...state,
        reviews: [created, ...state.reviews],
        wallet: {
          ...state.wallet,
          travelPoints: state.wallet.travelPoints + 50,
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Review submitted',
            detail: `${created.itemTitle} · ${created.rating}★`,
            category: 'review',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
    },
    [state, persist]
  );

  const updateReview = useCallback(
    (id: string, rating: number, comment: string) => {
      persist({
        ...state,
        reviews: state.reviews.map((r) =>
          r.id === id ? { ...r, rating, comment: comment.trim() } : r
        ),
      });
    },
    [state, persist]
  );

  const deleteReview = useCallback(
    (id: string) => {
      persist({
        ...state,
        reviews: state.reviews.filter((r) => r.id !== id),
      });
    },
    [state, persist]
  );

  const createSupportTicket = useCallback(
    (input: { subject: string; category: string; bookingRef?: string; message: string }) => {
      const ticket: SupportTicketEntry = {
        id: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
        subject: input.subject.trim(),
        category: input.category,
        bookingRef: input.bookingRef || undefined,
        status: 'Open',
        updatedAt: new Date().toISOString(),
        lastMessage: input.message.trim(),
      };
      persist({
        ...state,
        supportTickets: [ticket, ...state.supportTickets],
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Support request created',
            detail: `${ticket.id} · ${ticket.subject}`,
            category: 'profile',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
      return ticket;
    },
    [state, persist]
  );

  const revokeSession = useCallback(
    (sessionId: string) => {
      persist({
        ...state,
        sessions: state.sessions.filter((s) => s.id !== sessionId || s.current),
        activities: [
          {
            id: `act-${Date.now()}`,
            action: 'Session signed out',
            detail: 'Signed out remote browser session',
            category: 'security',
            timestamp: new Date().toISOString(),
          },
          ...state.activities,
        ],
      });
    },
    [state, persist]
  );

  const upcomingTrip = useMemo(
    () =>
      state.trips.find(
        (t) => t.status === 'Upcoming' || t.status === 'Ongoing' || t.status === 'Planned'
      ) || null,
    [state.trips]
  );

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  return (
    <AccountDataContext.Provider
      value={{
        isHydrated,
        trips: state.trips,
        bookings: state.bookings,
        wishlist: state.wishlist,
        notifications: state.notifications,
        paymentMethods: state.paymentMethods,
        wallet: state.wallet,
        transactions: state.transactions,
        coupons: AVAILABLE_COUPONS,
        reviews: state.reviews,
        supportTickets: state.supportTickets,
        activities: state.activities,
        sessions: state.sessions,
        unreadNotificationsCount,
        upcomingTrip,
        duplicateTrip,
        deleteTrip,
        createManualTrip,
        cancelBooking,
        removeWishlistItem,
        addWishlistItem,
        moveWishlistToTrip,
        isWishlisted,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        addPaymentMethod,
        removePaymentMethod,
        setDefaultPaymentMethod,
        topUpWallet,
        addReview,
        updateReview,
        deleteReview,
        createSupportTicket,
        revokeSession,
        logActivity,
      }}
    >
      {children}
    </AccountDataContext.Provider>
  );
}

export function useAccountData() {
  const ctx = useContext(AccountDataContext);
  if (!ctx) {
    throw new Error('useAccountData must be used within an AccountDataProvider');
  }
  return ctx;
}
