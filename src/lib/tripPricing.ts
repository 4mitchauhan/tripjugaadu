import { TripCartItem, CityTripGroup } from './tripCartTypes';

export interface CouponRule {
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
  minSubtotal?: number;
  minCities?: number;
}

export const AVAILABLE_COUPONS: CouponRule[] = [
  {
    code: 'JUGAAD10',
    label: '10% off up to ₹2,000',
    type: 'percent',
    value: 10,
    maxDiscount: 2000,
    minSubtotal: 1000
  },
  {
    code: 'WELCOME500',
    label: '₹500 off on trips ₹3,000+',
    type: 'flat',
    value: 500,
    minSubtotal: 3000
  },
  {
    code: 'TRIP15',
    label: '15% off multi-city trips (2+ cities)',
    type: 'percent',
    value: 15,
    maxDiscount: 4000,
    minCities: 2
  }
];

export interface GSTBreakdown {
  hotelsGst: number;
  activitiesGst: number;
  serviceFeeGst: number;
  totalGst: number;
  effectiveRatePercent: number;
  summaryNote: string;
}

export interface TripPricingSummary {
  hotelsTotal: number;
  activitiesTotal: number;
  transportTotal: number;
  subtotal: number;
  serviceFee: number;
  discountAmount: number;
  appliedCoupon: string | null;
  couponLabel: string | null;
  couponError: string | null;
  gstAmount: number;
  gstBreakdown: GSTBreakdown;
  totalPayable: number;
}

/**
 * Sum item totals grouped by item category
 */
export function calculateCategoryBreakdown(items: TripCartItem[]) {
  let hotelsTotal = 0;
  let activitiesTotal = 0;
  let transportTotal = 0;

  items.forEach((entry) => {
    const amount = entry.calculatedPrice || 0;
    if (entry.item.type === 'stay') {
      hotelsTotal += amount;
    } else if (entry.item.type === 'transport') {
      transportTotal += amount;
    } else {
      activitiesTotal += amount;
    }
  });

  return { hotelsTotal, activitiesTotal, transportTotal };
}

/**
 * Total base amount across all selected trip items
 */
export function calculateSubtotal(items: TripCartItem[]): number {
  return items.reduce((sum, entry) => sum + (entry.calculatedPrice || 0), 0);
}

/**
 * Transparent marketplace platform & booking support fee (2% capped at ₹499)
 */
export function calculateFees(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return Math.min(499, Math.round(subtotal * 0.02));
}

/**
 * Calculate discount for a coupon code against current subtotal & city count
 */
export function calculateDiscount(
  subtotal: number,
  cityCount: number,
  couponCode?: string | null,
  extraCoupons?: CouponRule[]
): { discountAmount: number; appliedCoupon: string | null; couponLabel: string | null; error: string | null } {
  if (!couponCode || !couponCode.trim() || subtotal <= 0) {
    return { discountAmount: 0, appliedCoupon: null, couponLabel: null, error: null };
  }

  const normalized = couponCode.trim().toUpperCase();
  const merged = [...(extraCoupons || []), ...AVAILABLE_COUPONS];
  const rule = merged.find((c) => c.code === normalized);

  if (!rule) {
    return {
      discountAmount: 0,
      appliedCoupon: null,
      couponLabel: null,
      error: `Invalid code "${normalized}". Try JUGAAD10 or WELCOME500.`
    };
  }

  if (rule.minSubtotal && subtotal < rule.minSubtotal) {
    return {
      discountAmount: 0,
      appliedCoupon: null,
      couponLabel: null,
      error: `${rule.code} requires a minimum subtotal of ₹${rule.minSubtotal.toLocaleString('en-IN')}.`
    };
  }

  if (rule.minCities && cityCount < rule.minCities) {
    return {
      discountAmount: 0,
      appliedCoupon: null,
      couponLabel: null,
      error: `${rule.code} applies to itineraries with ${rule.minCities}+ cities.`
    };
  }

  let discount =
    rule.type === 'percent' ? Math.round((subtotal * rule.value) / 100) : rule.value;

  if (rule.maxDiscount) {
    discount = Math.min(discount, rule.maxDiscount);
  }
  discount = Math.min(discount, subtotal);

  return {
    discountAmount: discount,
    appliedCoupon: rule.code,
    couponLabel: rule.label,
    error: null
  };
}

/**
 * Indian travel & hospitality GST rules applied item-by-item:
 * - Hotel stays <= ₹1,000 / night: 0% GST
 * - Hotel stays ₹1,001 – ₹7,500 / night: 12% GST
 * - Hotel stays > ₹7,500 / night: 18% GST
 * - Tours, activities & transfers: 5% GST
 * - Platform service fee: 18% GST
 * Any cart-level discount proportionally reduces taxable item amounts.
 */
export function calculateGST(
  items: TripCartItem[],
  subtotal: number,
  serviceFee: number,
  discountAmount: number
): GSTBreakdown {
  if (subtotal <= 0) {
    return {
      hotelsGst: 0,
      activitiesGst: 0,
      serviceFeeGst: 0,
      totalGst: 0,
      effectiveRatePercent: 0,
      summaryNote: 'GST calculated per category'
    };
  }

  const taxableRatio = Math.max(0, (subtotal - discountAmount) / subtotal);
  let hotelsGst = 0;
  let activitiesGst = 0;

  items.forEach((entry) => {
    const netAmount = (entry.calculatedPrice || 0) * taxableRatio;
    if (entry.item.type === 'stay') {
      const nightlyRate = entry.item.price || 0;
      const stayRate = nightlyRate <= 1000 ? 0 : nightlyRate <= 7500 ? 0.12 : 0.18;
      hotelsGst += netAmount * stayRate;
    } else {
      activitiesGst += netAmount * 0.05;
    }
  });

  const roundedHotelsGst = Math.round(hotelsGst);
  const roundedActivitiesGst = Math.round(activitiesGst);
  const roundedServiceFeeGst = Math.round(serviceFee * 0.18);
  const totalGst = roundedHotelsGst + roundedActivitiesGst + roundedServiceFeeGst;

  const taxableBase = Math.max(1, subtotal - discountAmount + serviceFee);
  const effectiveRatePercent = Math.round((totalGst / taxableBase) * 1000) / 10;

  return {
    hotelsGst: roundedHotelsGst,
    activitiesGst: roundedActivitiesGst,
    serviceFeeGst: roundedServiceFeeGst,
    totalGst,
    effectiveRatePercent,
    summaryNote: 'Stays 0–18% slab · Activities 5% · Service fee 18%'
  };
}

/**
 * Unified single source of truth for Trip Builder, Drawer, and Checkout pricing
 */
export function calculateTripPricing(
  items: TripCartItem[],
  cityGroups: CityTripGroup[],
  couponCode?: string | null,
  extraCoupons?: CouponRule[]
): TripPricingSummary {
  const { hotelsTotal, activitiesTotal, transportTotal } = calculateCategoryBreakdown(items);
  const subtotal = calculateSubtotal(items);
  const serviceFee = calculateFees(subtotal);
  const discountResult = calculateDiscount(subtotal, cityGroups.length, couponCode, extraCoupons);
  const gstBreakdown = calculateGST(items, subtotal, serviceFee, discountResult.discountAmount);
  const totalPayable = Math.max(
    0,
    subtotal + serviceFee + gstBreakdown.totalGst - discountResult.discountAmount
  );

  return {
    hotelsTotal,
    activitiesTotal,
    transportTotal,
    subtotal,
    serviceFee,
    discountAmount: discountResult.discountAmount,
    appliedCoupon: discountResult.appliedCoupon,
    couponLabel: discountResult.couponLabel,
    couponError: discountResult.error,
    gstAmount: gstBreakdown.totalGst,
    gstBreakdown,
    totalPayable
  };
}

/**
 * Helper to resolve state/region label for a city
 */
export function getRegionForCity(city: string): string {
  const c = city.toLowerCase();
  if (c.includes('rishi') || c.includes('mussoorie') || c.includes('tehri') || c.includes('dehradun') || c.includes('nainital')) {
    return 'Uttarakhand';
  }
  if (c.includes('manali') || c.includes('kasol') || c.includes('bir') || c.includes('spiti') || c.includes('shimla') || c.includes('dharam')) {
    return 'Himachal Pradesh';
  }
  if (c.includes('goa')) return 'Western Coast';
  if (c.includes('jaipur') || c.includes('udaipur') || c.includes('jodhpur')) return 'Rajasthan';
  if (c.includes('ladakh') || c.includes('leh')) return 'Ladakh';
  if (c.includes('varanasi')) return 'Uttar Pradesh';
  if (c.includes('munnar')) return 'Kerala';
  if (c.includes('delhi')) return 'Delhi NCR';
  if (c.includes('meghalaya') || c.includes('shillong')) return 'Meghalaya';
  return 'India';
}
