import { Stay } from '@/lib/data';

export interface StayEditorialMeta {
  category: string;
  coordinates: string;
  regionShort: string;
}

const STAY_EDITORIAL_MAP: Record<string, StayEditorialMeta> = {
  'riverside-retreat': {
    category: 'Luxury Retreat',
    coordinates: '30.13° N, 78.32° E',
    regionShort: 'Rishikesh',
  },
  'tehri-floating-huts': {
    category: 'Eco Stay',
    coordinates: '30.38° N, 78.48° E',
    regionShort: 'Tehri Lake',
  },
  'mountain-lodge': {
    category: 'Mountain Lodge',
    coordinates: '32.25° N, 77.18° E',
    regionShort: 'Old Manali',
  },
  'heritage-villa': {
    category: 'Heritage Home',
    coordinates: '15.59° N, 73.77° E',
    regionShort: 'Assagao, Goa',
  },
  'pangong-stargazer': {
    category: 'Stargazer Dome',
    coordinates: '33.76° N, 78.66° E',
    regionShort: 'Pangong Tso',
  },
  'whispering-deodars': {
    category: 'Glass Chalet',
    coordinates: '32.32° N, 77.16° E',
    regionShort: 'Solang Valley',
  },
  'alpine-camp': {
    category: 'Eco Camp',
    coordinates: '32.01° N, 77.31° E',
    regionShort: 'Parvati Valley',
  },
  'savoy-palace': {
    category: 'Heritage Palace',
    coordinates: '30.46° N, 78.06° E',
    regionShort: 'Mussoorie',
  },
};

export function getStayEditorialMeta(stay: Stay): StayEditorialMeta {
  if (STAY_EDITORIAL_MAP[stay.id]) {
    return STAY_EDITORIAL_MAP[stay.id];
  }

  const fallbackCategory = stay.vibeTag
    ? stay.vibeTag.replace(/[^\p{L}\p{N}\s&-]/gu, '').trim() || 'Curated Stay'
    : 'Curated Stay';
  const regionShort = stay.location.split(',')[1]?.trim() || stay.location;

  return {
    category: fallbackCategory,
    coordinates: 'Himalayan Trail',
    regionShort,
  };
}

export function formatStayRate(stay: Stay): string {
  if (typeof stay.numericPrice === 'number' && stay.numericPrice > 0) {
    return `₹${stay.numericPrice.toLocaleString('en-IN')}`;
  }
  return stay.price.replace(/\/night/i, '').trim();
}
