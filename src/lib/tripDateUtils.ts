import {
  TripCartItem,
  CityTripGroup,
  ClashingWarning,
  resolveDestinationMeta,
} from './tripCartTypes';

/**
 * Local YYYY-MM-DD date string (avoids UTC shift in IST and other timezones)
 */
export function getLocalTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Add days to a YYYY-MM-DD date string in local time
 */
export function addDaysToDate(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Calculate nights between two YYYY-MM-DD date strings.
 * Defaults to 1 if dates are identical or invalid.
 */
export function calculateNights(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 1;
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  const dt1 = new Date(y1, (m1 || 1) - 1, d1 || 1);
  const dt2 = new Date(y2, (m2 || 1) - 1, d2 || 1);
  const diffTime = dt2.getTime() - dt1.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}

/**
 * Format a YYYY-MM-DD string into readable "12 Oct 2026"
 */
export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return 'Select date';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

/**
 * Calculate item price based on priceUnit, nights, and guests
 */
export function calculateItemPrice(
  price: number,
  priceUnit: 'per person' | 'per night' | 'per group',
  guests: number,
  nights: number = 1
): number {
  const g = Math.max(1, guests || 1);
  const n = Math.max(1, nights || 1);

  if (priceUnit === 'per night') {
    return price * n;
  }
  if (priceUnit === 'per person') {
    return price * g;
  }
  // per group
  return price;
}

/**
 * Check for clashes, missing dates, and activity/stay date misalignments in a city
 */
export function detectCityWarnings(items: TripCartItem[], city: string): ClashingWarning[] {
  const warnings: ClashingWarning[] = [];

  // 1. Missing dates check
  const missingDateItems = items.filter((it) => !it.startDate);
  if (missingDateItems.length > 0) {
    warnings.push({
      city,
      type: 'missing_date',
      message: `${missingDateItems.length} ${missingDateItems.length === 1 ? 'item has' : 'items have'} no date selected.`,
      itemIds: missingDateItems.map((i) => i.cartItemId)
    });
  }

  // 2. Activity / experience time-clashes on same date and time slot
  const activitiesWithSlots = items.filter(
    (it) => it.item.type !== 'stay' && it.startDate && it.timeSlot
  );

  const slotMap: Record<string, TripCartItem[]> = {};
  activitiesWithSlots.forEach((act) => {
    const key = `${act.startDate}__${act.timeSlot}`;
    if (!slotMap[key]) slotMap[key] = [];
    slotMap[key].push(act);
  });

  Object.entries(slotMap).forEach(([key, clashes]) => {
    if (clashes.length > 1) {
      const [date, slot] = key.split('__');
      warnings.push({
        city,
        type: 'time_clash',
        message: `Schedule conflict: "${clashes[0].item.title}" and "${clashes[1].item.title}" overlap on ${formatDisplayDate(date)} at ${slot}.`,
        itemIds: clashes.map((c) => c.cartItemId)
      });
    }
  });

  // 3. Check if stay dates cover activities/experiences in this destination
  const stays = items.filter((it) => it.item.type === 'stay' && it.startDate && it.endDate);
  const activities = items.filter((it) => it.item.type !== 'stay' && it.startDate);

  if (stays.length > 0 && activities.length > 0) {
    activities.forEach((act) => {
      const actDate = act.startDate!;
      const isCovered = stays.some((stay) => {
        return actDate >= stay.startDate! && actDate <= stay.endDate!;
      });

      if (!isCovered) {
        warnings.push({
          city,
          type: 'uncovered_activity',
          message: `"${act.item.title}" on ${formatDisplayDate(actDate)} falls outside your stay dates in ${city}.`,
          itemIds: [act.cartItemId]
        });
      }
    });
  }

  return warnings;
}

/**
 * Group raw cart items dynamically by canonical destinationId (never destination name)
 * so items from the same destination always consolidate into one section, and removing
 * the last item removes the destination section automatically.
 */
export function buildCityGroups(items: TripCartItem[]): CityTripGroup[] {
  const groupsByDestinationId: Record<
    string,
    { destinationId: string; destinationName: string; items: TripCartItem[] }
  > = {};

  items.forEach((it) => {
    const meta = resolveDestinationMeta(
      it.destinationName || it.item.destinationName || it.item.city,
      it.destinationId || it.item.destinationId
    );
    const destId = meta.destinationId;
    if (!groupsByDestinationId[destId]) {
      groupsByDestinationId[destId] = {
        destinationId: destId,
        destinationName: meta.destinationName,
        items: [],
      };
    }
    groupsByDestinationId[destId].items.push(it);
  });

  return Object.values(groupsByDestinationId).map(
    ({ destinationId, destinationName, items: cityItems }) => {
      const subtotal = cityItems.reduce((acc, it) => acc + (it.calculatedPrice || 0), 0);
      const stays = cityItems.filter((it) => it.item.type === 'stay');
      const activities = cityItems.filter((it) => it.item.type !== 'stay');
      const warnings = detectCityWarnings(cityItems, destinationName);
      const hasDateWarnings = cityItems.some(
        (it) => !it.startDate || (it.item.type === 'stay' && !it.endDate)
      );

      return {
        destinationId,
        destinationName,
        city: destinationName,
        items: cityItems,
        subtotal,
        hasDateWarnings,
        warnings: warnings.map((w) => w.message),
        stays,
        activities,
      };
    }
  );
}
