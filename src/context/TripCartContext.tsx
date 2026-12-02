'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  BookableItem,
  TripCartItem,
  CityTripGroup,
  CheckoutCustomer,
  TripBookingResult,
  THREE_CITY_SAMPLE_CATALOG,
  BOOKABLE_ITEM_TYPES,
  toCanonicalItemType,
  normalizeBaseItemId,
  getCartItemKey,
  resolveDestinationMeta,
  isDestinationLevelEntry
} from '@/lib/tripCartTypes';
import {
  calculateNights,
  calculateItemPrice,
  buildCityGroups
} from '@/lib/tripDateUtils';
import {
  calculateTripPricing,
  CouponRule,
  TripPricingSummary
} from '@/lib/tripPricing';

interface TripCartContextType {
  items: TripCartItem[];
  itemCount: number;
  subtotal: number;
  serviceFee: number;
  discountAmount: number;
  appliedCoupon: string | null;
  gstAmount: number;
  grandTotal: number;
  pricing: TripPricingSummary;
  cityGroups: CityTripGroup[];
  hasAnyDateWarning: boolean;
  canCheckout: boolean;

  // Drawer UI state
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;

  // View state inside drawer (list or timeline)
  viewMode: 'list' | 'timeline';
  setViewMode: (mode: 'list' | 'timeline') => void;

  // Toast notification
  toastMessage: string | null;
  clearToast: () => void;

  // Cart operations
  addToTrip: (
    item: BookableItem,
    options?: {
      startDate?: string;
      endDate?: string;
      guests?: number;
      timeSlot?: string;
    }
  ) => { success: boolean; message: string; cartItemId: string };

  removeFromTrip: (cartItemId: string) => void;

  updateDates: (
    cartItemId: string,
    startDate?: string,
    endDate?: string,
    timeSlot?: string
  ) => void;

  updateGuests: (cartItemId: string, guests: number) => void;
  clearTrip: () => void;

  // Helpers (support itemType + itemId or canonical key/id)
  isInTrip: (itemTypeOrId: string, itemId?: string) => boolean;
  getCartItemFor: (itemTypeOrId: string, itemId?: string) => TripCartItem | undefined;
  removeByItemId: (itemTypeOrId: string, itemId?: string) => void;

  // City ordering
  cityOrder: string[];
  reorderCities: (cities: string[]) => void;
  sortByEarliestDate: () => void;

  // Coupons / Discounts
  applyCoupon: (code: string) => { success: boolean; error?: string };
  removeCoupon: () => void;

  // Share & Checkout
  getShareableLink: () => string;
  importSharedLink: (encoded: string) => number;
  completeBooking: (
    customer: CheckoutCustomer,
    paymentMethod: 'razorpay' | 'stripe' | 'pay_later'
  ) => Promise<TripBookingResult>;

  latestBooking: TripBookingResult | null;
}

const STORAGE_KEY = 'tj_trip_builder_cart_v3';
const COUPON_STORAGE_KEY = 'tj_trip_builder_coupon_v1';

const TripCartContext = createContext<TripCartContextType | undefined>(undefined);

function normalizeCartItemRecord(raw: any): TripCartItem | null {
  if (!raw || !raw.item || isDestinationLevelEntry(raw.item)) {
    return null;
  }
  const canonicalType = toCanonicalItemType(raw.itemType || raw.item.itemType || raw.item.type);
  const rawItemId = String(raw.itemId || raw.item.itemId || normalizeBaseItemId(raw.item.id, canonicalType));
  const itemKey = getCartItemKey(canonicalType, rawItemId);
  const dest = resolveDestinationMeta(
    raw.destinationName || raw.item.destinationName || raw.item.city,
    raw.destinationId || raw.item.destinationId
  );

  const normalizedBookable: BookableItem = {
    ...raw.item,
    itemType: canonicalType,
    itemId: rawItemId,
    destinationId: dest.destinationId,
    destinationName: dest.destinationName,
    city: dest.destinationName,
  };

  return {
    ...raw,
    itemKey,
    itemType: canonicalType,
    itemId: rawItemId,
    destinationId: dest.destinationId,
    destinationName: dest.destinationName,
    item: normalizedBookable,
  };
}

export function TripCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<TripCartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cityOrder, setCityOrder] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [liveCoupons, setLiveCoupons] = useState<CouponRule[]>([]);
  const [latestBooking, setLatestBooking] = useState<TripBookingResult | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Sync active admin-managed promo codes from public catalog API
  useEffect(() => {
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        const apiCoupons = payload?.data?.coupons;
        if (Array.isArray(apiCoupons)) {
          setLiveCoupons(
            apiCoupons.map((c: { code: string; discountType: string; discountValue: number; maxDiscount?: number; minBookingValue?: number }) => ({
              code: String(c.code || '').toUpperCase(),
              label:
                c.discountType === 'PERCENTAGE'
                  ? `${c.discountValue}% off${c.maxDiscount ? ` up to ₹${c.maxDiscount}` : ''}`
                  : `Flat ₹${c.discountValue} off`,
              type: c.discountType === 'PERCENTAGE' ? 'percent' : 'flat',
              value: Number(c.discountValue || 0),
              maxDiscount: c.maxDiscount ? Number(c.maxDiscount) : undefined,
              minSubtotal: c.minBookingValue ? Number(c.minBookingValue) : undefined,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  // 1. Restore from localStorage on mount (sanitize & migrate legacy city entries)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const normalized = parsed
            .map(normalizeCartItemRecord)
            .filter((it): it is TripCartItem => it !== null);
          setItems(normalized);
        }
      }
      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) {
        setCouponCode(savedCoupon);
      }
    } catch {
      // Graceful fallback if storage is unavailable
    }
    setIsHydrated(true);
  }, []);

  // 2. Persist to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      if (couponCode) {
        localStorage.setItem(COUPON_STORAGE_KEY, couponCode);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {}
  }, [items, couponCode, isHydrated]);

  // Toast helper
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3800);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  // 3. Computed Totals & City Groups
  const rawCityGroups = useMemo(() => buildCityGroups(items), [items]);

  // Apply custom destination ordering if set, otherwise natural discovery order
  const cityGroups = useMemo(() => {
    if (cityOrder.length === 0) return rawCityGroups;
    return [...rawCityGroups].sort((a, b) => {
      const idxA =
        cityOrder.indexOf(a.destinationId) !== -1
          ? cityOrder.indexOf(a.destinationId)
          : cityOrder.indexOf(a.city);
      const idxB =
        cityOrder.indexOf(b.destinationId) !== -1
          ? cityOrder.indexOf(b.destinationId)
          : cityOrder.indexOf(b.city);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [rawCityGroups, cityOrder]);

  const itemCount = useMemo(() => items.length, [items]);

  const pricing = useMemo(
    () => calculateTripPricing(items, cityGroups, couponCode, liveCoupons),
    [items, cityGroups, couponCode, liveCoupons]
  );

  const subtotal = pricing.subtotal;
  const serviceFee = pricing.serviceFee;
  const discountAmount = pricing.discountAmount;
  const appliedCoupon = pricing.appliedCoupon;
  const gstAmount = pricing.gstAmount;
  const grandTotal = pricing.totalPayable;

  const hasAnyDateWarning = useMemo(() => {
    return items.some((it) => !it.startDate || (it.item.type === 'stay' && !it.endDate));
  }, [items]);

  const canCheckout = useMemo(() => {
    if (items.length === 0) return false;
    return !hasAnyDateWarning;
  }, [items.length, hasAnyDateWarning]);

  // 4. Drawer controls
  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  // 5. Query helpers (support both isInTrip(itemType, itemId) and legacy isInTrip(itemId))
  const matchesCartItem = useCallback(
    (it: TripCartItem, itemTypeOrId: string, maybeItemId?: string) => {
      if (maybeItemId !== undefined) {
        const targetKey = getCartItemKey(itemTypeOrId, maybeItemId);
        const targetBase = normalizeBaseItemId(maybeItemId, itemTypeOrId);
        return (
          it.itemKey === targetKey ||
          (toCanonicalItemType(it.itemType || it.item.type) === toCanonicalItemType(itemTypeOrId) &&
            (it.itemId === targetBase || it.item.id.toLowerCase() === maybeItemId.toLowerCase()))
        );
      }
      const rawLower = String(itemTypeOrId || '').trim().toLowerCase();
      if (!rawLower) return false;
      const targetKey = getCartItemKey(rawLower);
      return (
        it.item.id.toLowerCase() === rawLower ||
        it.itemId === rawLower ||
        it.itemKey === targetKey
      );
    },
    []
  );

  const isInTrip = useCallback(
    (itemTypeOrId: string, itemId?: string) => {
      return items.some((it) => matchesCartItem(it, itemTypeOrId, itemId));
    },
    [items, matchesCartItem]
  );

  const getCartItemFor = useCallback(
    (itemTypeOrId: string, itemId?: string) => {
      return items.find((it) => matchesCartItem(it, itemTypeOrId, itemId));
    },
    [items, matchesCartItem]
  );

  // 6. Add to trip (bookable inventory only; destinations never enter cart)
  const addToTrip = useCallback(
    (
      bookable: BookableItem,
      options?: {
        startDate?: string;
        endDate?: string;
        guests?: number;
        timeSlot?: string;
      }
    ) => {
      if (!bookable || isDestinationLevelEntry(bookable) || !BOOKABLE_ITEM_TYPES.has(bookable.type)) {
        const msg = 'Explore a destination to select a specific adventure, stay, or experience.';
        showToast(msg);
        return { success: false, message: msg, cartItemId: '' };
      }

      const canonicalType = toCanonicalItemType(bookable.itemType || bookable.type);
      const rawItemId = String(bookable.itemId || normalizeBaseItemId(bookable.id, canonicalType));
      const itemKey = getCartItemKey(canonicalType, rawItemId);
      const dest = resolveDestinationMeta(
        bookable.destinationName || bookable.city,
        bookable.destinationId
      );

      const enrichedBookable: BookableItem = {
        ...bookable,
        itemType: canonicalType,
        itemId: rawItemId,
        destinationId: dest.destinationId,
        destinationName: dest.destinationName,
        city: dest.destinationName,
      };

      const guests = options?.guests || 2;
      const startDate = options?.startDate;
      const endDate = options?.endDate;
      const timeSlot = options?.timeSlot || (bookable.timeSlots ? bookable.timeSlots[0] : undefined);

      const nights =
        bookable.type === 'stay' && startDate && endDate
          ? calculateNights(startDate, endDate)
          : 1;

      const calculatedPrice = calculateItemPrice(bookable.price, bookable.priceUnit, guests, nights);

      // Check if this specific bookable item is already added (for same dates)
      const existing = items.find((it) => {
        if (it.itemKey !== itemKey && it.item.id !== enrichedBookable.id) return false;
        if (startDate && it.startDate !== startDate) return false;
        return true;
      });

      if (existing) {
        showToast(`"${enrichedBookable.title}" is already in your trip!`);
        return { success: false, message: 'Already in your trip', cartItemId: existing.cartItemId };
      }

      const cartItemId = `${canonicalType.toLowerCase()}-${rawItemId}_${Date.now()}`;
      const newItem: TripCartItem = {
        cartItemId,
        itemKey,
        itemType: canonicalType,
        itemId: rawItemId,
        destinationId: dest.destinationId,
        destinationName: dest.destinationName,
        item: enrichedBookable,
        startDate,
        endDate,
        timeSlot,
        guests,
        nights,
        calculatedPrice,
        addedAt: Date.now()
      };

      setItems((prev) => [...prev, newItem]);
      showToast(`Added "${enrichedBookable.title}" under ${dest.destinationName}!`);

      return {
        success: true,
        message: `Added under ${dest.destinationName}`,
        cartItemId
      };
    },
    [items, showToast]
  );

  // 7. Remove operations
  const removeFromTrip = useCallback(
    (cartItemId: string) => {
      setItems((prev) => {
        const itemToRemove = prev.find((it) => it.cartItemId === cartItemId);
        if (itemToRemove) {
          showToast(`Removed "${itemToRemove.item.title}" from trip.`);
        }
        return prev.filter((it) => it.cartItemId !== cartItemId);
      });
    },
    [showToast]
  );

  const removeByItemId = useCallback(
    (itemTypeOrId: string, itemId?: string) => {
      setItems((prev) => {
        const target = prev.find((it) => matchesCartItem(it, itemTypeOrId, itemId));
        if (target) {
          showToast(`Removed "${target.item.title}" from trip.`);
        }
        return prev.filter((it) => !matchesCartItem(it, itemTypeOrId, itemId));
      });
    },
    [matchesCartItem, showToast]
  );

  // 8. Update dates and guests
  const updateDates = useCallback(
    (cartItemId: string, startDate?: string, endDate?: string, timeSlot?: string) => {
      setItems((prev) =>
        prev.map((it) => {
          if (it.cartItemId !== cartItemId) return it;

          const nights =
            it.item.type === 'stay' && startDate && endDate
              ? calculateNights(startDate, endDate)
              : it.nights || 1;

          const calculatedPrice = calculateItemPrice(
            it.item.price,
            it.item.priceUnit,
            it.guests,
            nights
          );

          return {
            ...it,
            startDate: startDate !== undefined ? startDate : it.startDate,
            endDate: endDate !== undefined ? endDate : it.endDate,
            timeSlot: timeSlot !== undefined ? timeSlot : it.timeSlot,
            nights,
            calculatedPrice
          };
        })
      );
    },
    []
  );

  const updateGuests = useCallback((cartItemId: string, guests: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.cartItemId !== cartItemId) return it;
        const validGuests = Math.max(1, Math.min(it.item.maxGuests || 20, guests));
        const calculatedPrice = calculateItemPrice(
          it.item.price,
          it.item.priceUnit,
          validGuests,
          it.nights || 1
        );
        return {
          ...it,
          guests: validGuests,
          calculatedPrice
        };
      })
    );
  }, []);

  const clearTrip = useCallback(() => {
    setItems([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    showToast('Your Trip cart has been cleared.');
  }, [showToast]);

  // 9. Reordering & Sorting
  const reorderCities = useCallback((newOrder: string[]) => {
    setCityOrder(newOrder);
  }, []);

  const sortByEarliestDate = useCallback(() => {
    const sorted = [...rawCityGroups].sort((a, b) => {
      const earliestA = a.items.find((i) => i.startDate)?.startDate || '9999-99-99';
      const earliestB = b.items.find((i) => i.startDate)?.startDate || '9999-99-99';
      return earliestA.localeCompare(earliestB);
    });
    setCityOrder(sorted.map((g) => g.destinationId));
    showToast('Sorted destinations by chronological travel date.');
  }, [rawCityGroups, showToast]);

  // 10. Generate & import shareable link
  const getShareableLink = useCallback(() => {
    if (typeof window === 'undefined') return '';
    try {
      const payload = items.map((it) => ({
        id: it.item.id,
        iid: it.itemId,
        itp: it.itemType,
        di: it.destinationId,
        dn: it.destinationName,
        ti: it.item.title,
        ty: it.item.type,
        ci: it.item.city,
        pr: it.item.price,
        pu: it.item.priceUnit,
        im: it.item.image,
        s: it.startDate,
        e: it.endDate,
        g: it.guests,
        t: it.timeSlot
      }));
      const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
      return `${window.location.origin}/trip-builder?shared=${encoded}`;
    } catch {
      return window.location.href;
    }
  }, [items]);

  const importSharedLink = useCallback(
    (encoded: string): number => {
      try {
        const decoded = JSON.parse(decodeURIComponent(atob(encoded)));
        if (!Array.isArray(decoded) || decoded.length === 0) return 0;

        let addedCount = 0;
        setItems((prev) => {
          const next = [...prev];
          decoded.forEach((entry: any) => {
            if (!entry || isDestinationLevelEntry({ id: entry.id, itemId: entry.iid, type: entry.ty, itemType: entry.itp })) {
              return;
            }
            const catalogMatch = THREE_CITY_SAMPLE_CATALOG.find((c) => c.id === entry.id);
            const rawBookable: BookableItem = catalogMatch || {
              id: entry.id || `shared-${Date.now()}-${Math.random()}`,
              itemId: entry.iid,
              itemType: entry.itp,
              type: entry.ty || 'activity',
              destinationId: entry.di,
              destinationName: entry.dn || entry.ci || 'India',
              city: entry.dn || entry.ci || 'India',
              title: entry.ti || 'Shared Trip Experience',
              image:
                entry.im ||
                'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=640&q=75',
              price: Number(entry.pr) || 1999,
              priceUnit: entry.pu || 'per person',
              maxGuests: 8
            };
            const dest = resolveDestinationMeta(
              rawBookable.destinationName || rawBookable.city,
              rawBookable.destinationId
            );
            const canonicalType = toCanonicalItemType(rawBookable.itemType || rawBookable.type);
            const rawItemId = String(rawBookable.itemId || normalizeBaseItemId(rawBookable.id, canonicalType));
            const itemKey = getCartItemKey(canonicalType, rawItemId);

            const exists = next.some(
              (it) => (it.itemKey === itemKey || it.item.id === rawBookable.id) && it.startDate === entry.s
            );
            if (!exists) {
              const nights =
                rawBookable.type === 'stay' && entry.s && entry.e
                  ? calculateNights(entry.s, entry.e)
                  : 1;
              const guests = Math.max(1, Number(entry.g) || 2);
              next.push({
                cartItemId: `${rawBookable.id}_${Date.now()}_${addedCount}`,
                itemKey,
                itemType: canonicalType,
                itemId: rawItemId,
                destinationId: dest.destinationId,
                destinationName: dest.destinationName,
                item: {
                  ...rawBookable,
                  itemType: canonicalType,
                  itemId: rawItemId,
                  destinationId: dest.destinationId,
                  destinationName: dest.destinationName,
                  city: dest.destinationName,
                },
                startDate: entry.s,
                endDate: entry.e,
                timeSlot: entry.t,
                guests,
                nights,
                calculatedPrice: calculateItemPrice(
                  rawBookable.price,
                  rawBookable.priceUnit,
                  guests,
                  nights
                ),
                addedAt: Date.now() + addedCount
              });
              addedCount += 1;
            }
          });
          return next;
        });

        if (addedCount > 0) {
          showToast(`Loaded ${addedCount} shared item${addedCount > 1 ? 's' : ''} into your Trip Builder.`);
        }
        return addedCount;
      } catch {
        return 0;
      }
    },
    [showToast]
  );

  // 11. Complete Booking Checkout
  const completeBooking = useCallback(
    async (
      customer: CheckoutCustomer,
      paymentMethod: 'razorpay' | 'stripe' | 'pay_later'
    ): Promise<TripBookingResult> => {
      const bookingId = `TJ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      const result: TripBookingResult = {
        bookingId,
        createdAt: new Date().toISOString(),
        customer,
        cityGroups,
        totalItems: itemCount,
        subtotal,
        serviceFee,
        discountAmount,
        appliedCoupon,
        gstAmount,
        grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'pay_later' ? 'pending' : 'paid'
      };

      setLatestBooking(result);

      // Store in booking history
      try {
        const historyKey = 'tj_booking_orders';
        const existingHistory = JSON.parse(localStorage.getItem(historyKey) || '[]');
        localStorage.setItem(historyKey, JSON.stringify([result, ...existingHistory]));
      } catch {}

      // Clear the active cart & coupon after successful reservation
      setItems([]);
      setCouponCode(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(COUPON_STORAGE_KEY);
      } catch {}

      return result;
    },
    [cityGroups, itemCount, subtotal, serviceFee, discountAmount, appliedCoupon, gstAmount, grandTotal]
  );

  // Coupon handlers
  const applyCoupon = useCallback(
    (code: string): { success: boolean; error?: string } => {
      const check = calculateTripPricing(items, cityGroups, code, liveCoupons);
      if (check.couponError) {
        return { success: false, error: check.couponError };
      }
      if (check.appliedCoupon) {
        setCouponCode(check.appliedCoupon);
        showToast(`Applied ${check.appliedCoupon}: saved ₹${check.discountAmount.toLocaleString('en-IN')}`);
        return { success: true };
      }
      return { success: false, error: 'Unable to apply coupon.' };
    },
    [items, cityGroups, liveCoupons, showToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    showToast('Discount code removed.');
  }, [showToast]);

  return (
    <TripCartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        serviceFee,
        discountAmount,
        appliedCoupon,
        gstAmount,
        grandTotal,
        pricing,
        cityGroups,
        hasAnyDateWarning,
        canCheckout,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        viewMode,
        setViewMode,
        toastMessage,
        clearToast,
        addToTrip,
        removeFromTrip,
        removeByItemId,
        updateDates,
        updateGuests,
        clearTrip,
        isInTrip,
        getCartItemFor,
        cityOrder,
        reorderCities,
        sortByEarliestDate,
        applyCoupon,
        removeCoupon,
        getShareableLink,
        importSharedLink,
        completeBooking,
        latestBooking
      }}
    >
      {children}
    </TripCartContext.Provider>
  );
}

export function useTripCart() {
  const context = useContext(TripCartContext);
  if (!context) {
    throw new Error('useTripCart must be used within a TripCartProvider');
  }
  return context;
}
