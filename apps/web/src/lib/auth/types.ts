export type UserRole = 'USER' | 'PROVIDER' | 'ADMIN';

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'OPERATIONS_ADMIN'
  | 'CONTENT_ADMIN'
  | 'FINANCE_ADMIN'
  | 'SUPPORT_ADMIN';

export type AuthProviderKind = 'email' | 'phone' | 'google' | 'apple';

export type OtpPurpose = 'signup' | 'login' | 'reset' | 'verify_email' | 'verify_phone';

export type TravelStyleOption =
  | 'Solo'
  | 'Couple'
  | 'Family'
  | 'Friends'
  | 'Backpacking'
  | 'Luxury'
  | 'Budget'
  | 'Adventure';

export type ActivityPreferenceOption =
  | 'Adventure'
  | 'Trekking'
  | 'Camping'
  | 'Water sports'
  | 'Cultural travel'
  | 'Wildlife'
  | 'Beaches'
  | 'Mountains';

export interface TravellerProfile {
  city: string;
  state: string;
  country: string;
  dateOfBirth?: string;
  gender?: string;
  emergencyContact?: string;
  bio?: string;
}

export interface TravellerPreferences {
  travelStyles: TravelStyleOption[];
  preferredActivities: ActivityPreferenceOption[];
  preferredDestinations: string[];
  notificationsEnabled: boolean;
  marketingEmails: boolean;
  tripReminders: boolean;
}

export interface PublicUser {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  adminRole?: AdminRole;
  avatarUrl: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  onboardingCompleted: boolean;
  profile: TravellerProfile;
  preferences: TravellerPreferences;
  createdAt: string;
}

export interface SavedTripItem {
  id: string;
  title: string;
  city: string;
  type: 'stay' | 'adventure' | 'experience' | 'transport';
  price: number;
  dayNumber?: number;
}

export interface SavedTripRecord {
  id: string;
  title: string;
  destination: string;
  destinationId: string;
  coverImage: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  travelers: number;
  estimatedCost: number;
  status: 'Draft' | 'Planned' | 'Upcoming' | 'Completed' | 'Cancelled';
  activitiesCount: number;
  items: SavedTripItem[];
  updatedAt: string;
}

export type BookingCategory = 'stays' | 'adventures' | 'activities' | 'transport';

export interface BookingRecord {
  id: string;
  bookingRef: string;
  category: BookingCategory;
  title: string;
  providerName: string;
  providerPhone: string;
  providerEmail: string;
  destination: string;
  destinationId: string;
  coverImage: string;
  dateLabel: string;
  timeLabel: string;
  travelers: number;
  amount: number;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  bookingStatus: 'Confirmed' | 'Pending' | 'Upcoming' | 'Completed' | 'Cancelled';
  travellerName: string;
  meetingPoint: string;
  instructions: string[];
  createdAt: string;
}

export interface WishlistEntry {
  id: string;
  slug: string;
  type: 'destination' | 'stay' | 'adventure' | 'experience';
  title: string;
  location: string;
  rating: string;
  startingPrice: string;
  image: string;
  href: string;
}

export type NotificationKind =
  | 'booking_confirmed'
  | 'booking_pending'
  | 'booking_cancelled'
  | 'payment_success'
  | 'payment_failed'
  | 'trip_reminder'
  | 'provider_response'
  | 'new_offer'
  | 'system';

export interface NotificationEntry {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  href?: string;
}

export const TRAVEL_STYLE_OPTIONS: {
  id: TravelStyleOption;
  label: string;
  hint: string;
}[] = [
  { id: 'Adventure', label: 'Adventure', hint: 'Rapids, bungee & high passes' },
  { id: 'Solo', label: 'Solo', hint: 'Flexible trails & social stays' },
  { id: 'Couple', label: 'Couple', hint: 'Scenic retreats & quiet mornings' },
  { id: 'Family', label: 'Family', hint: 'Comfortable pacing & verified hosts' },
  { id: 'Friends', label: 'Friends', hint: 'Group camps & road trips' },
  { id: 'Backpacking', label: 'Backpacking', hint: 'Hostels, buses & local eats' },
  { id: 'Budget', label: 'Budget', hint: 'High value under ₹5,000/day' },
  { id: 'Luxury', label: 'Luxury', hint: 'Heritage palaces & spa retreats' },
];

export const ACTIVITY_OPTIONS: ActivityPreferenceOption[] = [
  'Adventure',
  'Trekking',
  'Camping',
  'Water sports',
  'Cultural travel',
  'Wildlife',
  'Beaches',
  'Mountains',
];
