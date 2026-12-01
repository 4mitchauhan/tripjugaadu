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
  BookingRecord,
  NotificationEntry,
  SavedTripRecord,
  WishlistEntry,
} from '@/lib/auth/types';
import { ADVENTURES, DESTINATIONS, EXPERIENCES, STAYS } from '@/lib/data';

interface UserAccountState {
  trips: SavedTripRecord[];
  bookings: BookingRecord[];
  wishlist: WishlistEntry[];
  notifications: NotificationEntry[];
}

interface AccountDataContextValue {
  trips: SavedTripRecord[];
  bookings: BookingRecord[];
  wishlist: WishlistEntry[];
  notifications: NotificationEntry[];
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
  isWishlisted: (entryId: string) => boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (
    entry: Omit<NotificationEntry, 'id' | 'createdAt' | 'read'>
  ) => void;
}

const AccountDataContext = createContext<AccountDataContextValue | null>(null);

function getSeedStateForUser(userId: string, fullName: string): UserAccountState {
  // Only the pre-seeded demo account starts with rich itinerary/booking history.
  // Newly registered travellers start cleanly with helpful empty states.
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
        title: 'Upcoming Trip in 13 Days',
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
  };
}

export function AccountDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { latestBooking } = useTripCart();
  const [state, setState] = useState<UserAccountState>({
    trips: [],
    bookings: [],
    wishlist: [],
    notifications: [],
  });

  // Load account workspace scoped to active user
  useEffect(() => {
    if (!user) {
      setState({ trips: [], bookings: [], wishlist: [], notifications: [] });
      return;
    }
    const storageKey = `tj_account_workspace_v1_${user.id}`;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as UserAccountState;
        setState(parsed);
        return;
      }
    } catch {}

    const seeded = getSeedStateForUser(user.id, user.fullName);
    setState(seeded);
    try {
      localStorage.setItem(storageKey, JSON.stringify(seeded));
    } catch {}
  }, [user]);

  const persist = useCallback(
    (next: UserAccountState) => {
      setState(next);
      if (user) {
        try {
          localStorage.setItem(
            `tj_account_workspace_v1_${user.id}`,
            JSON.stringify(next)
          );
        } catch {}
      }
    },
    [user]
  );

  // Sync newly completed Checkout bookings into user's Bookings & Notifications automatically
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

      const updated: UserAccountState = {
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        notifications: [newNotif, ...prev.notifications],
      };

      try {
        localStorage.setItem(
          `tj_account_workspace_v1_${user.id}`,
          JSON.stringify(updated)
        );
      } catch {}
      return updated;
    });
  }, [user, latestBooking]);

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
      persist({ ...state, trips: [copy, ...state.trips] });
      return copy;
    },
    [state, persist]
  );

  const deleteTrip = useCallback(
    (tripId: string) => {
      persist({ ...state, trips: state.trips.filter((t) => t.id !== tripId) });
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
      const created: SavedTripRecord = {
        id: `trip-${Date.now()}`,
        title: input.title.trim() || `${input.destination} Custom Plan`,
        destination: input.destination.trim() || 'Rishikesh, Uttarakhand',
        destinationId: matchedDest?.id || 'rishikesh',
        coverImage: matchedDest?.image || DESTINATIONS[2].image,
        startDate: input.startDate || '2026-12-20',
        endDate: input.endDate || '2026-12-23',
        daysCount: 4,
        travelers: Math.max(1, input.travelers || 2),
        estimatedCost: 0,
        status: 'Draft',
        activitiesCount: 0,
        items: [],
        updatedAt: new Date().toISOString(),
      };
      persist({ ...state, trips: [created, ...state.trips] });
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
                target.paymentStatus === 'Paid' ? ' and refund initiated' : ''
              }.`,
              createdAt: new Date().toISOString(),
              read: false,
              href: `/bookings/${target.id}`,
            },
            ...state.notifications,
          ]
        : state.notifications;

      persist({ ...state, bookings: nextBookings, notifications: nextNotifs });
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
      persist({ ...state, wishlist: [entry, ...state.wishlist] });
    },
    [state, persist]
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

  const upcomingTrip = useMemo(
    () =>
      state.trips.find((t) => t.status === 'Upcoming' || t.status === 'Planned') ||
      null,
    [state.trips]
  );

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  return (
    <AccountDataContext.Provider
      value={{
        trips: state.trips,
        bookings: state.bookings,
        wishlist: state.wishlist,
        notifications: state.notifications,
        unreadNotificationsCount,
        upcomingTrip,
        duplicateTrip,
        deleteTrip,
        createManualTrip,
        cancelBooking,
        removeWishlistItem,
        addWishlistItem,
        isWishlisted,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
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
