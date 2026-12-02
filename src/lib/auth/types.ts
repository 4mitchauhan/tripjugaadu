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
  | 'Adventure'
  | 'Relaxation'
  | 'Group'
  | 'Nature'
  | 'Spiritual'
  | 'Cultural';

export type ActivityPreferenceOption =
  | 'Adventure'
  | 'Trekking'
  | 'Camping'
  | 'Water sports'
  | 'Cultural travel'
  | 'Wildlife'
  | 'Beaches'
  | 'Mountains'
  | 'Rafting'
  | 'Bungee jumping'
  | 'Paragliding'
  | 'Scuba diving'
  | 'Sightseeing'
  | 'Food experiences'
  | 'Photography'
  | 'Wellness';

export type AccommodationPreference =
  | 'Hostel'
  | 'Homestay'
  | 'Hotel'
  | 'Resort'
  | 'Luxury';

export type TripDurationOption = '1-3' | '4-7' | '8-14' | '15+';

export interface TravellerProfile {
  city: string;
  state: string;
  country: string;
  dateOfBirth?: string;
  gender?: string;
  preferredLanguage?: string;
  username?: string;
  identityVerified?: boolean;
  emergencyContact?: string;
  bio?: string;
}

export interface TravellerPreferences {
  travelStyles: TravelStyleOption[];
  preferredActivities: ActivityPreferenceOption[];
  preferredDestinations: string[];
  accommodationPreferences?: AccommodationPreference[];
  budgetMin?: number;
  budgetMax?: number;
  travelPace?: number; // 0 (Relaxed) to 100 (Packed)
  preferredDuration?: TripDurationOption;
  notificationsEnabled: boolean;
  marketingEmails: boolean;
  tripReminders: boolean;
  bookingAlerts?: boolean;
  cancellationAlerts?: boolean;
  refundAlerts?: boolean;
  checkInReminders?: boolean;
  activityUpdates?: boolean;
  offersCoupons?: boolean;
  securityAlerts?: boolean;
  loginAlerts?: boolean;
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
  status: 'Draft' | 'Planned' | 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
  activitiesCount: number;
  items: SavedTripItem[];
  updatedAt: string;
}

export type BookingCategory =
  | 'stays'
  | 'adventures'
  | 'activities'
  | 'transport'
  | 'guides'
  | 'packages';

export interface BookingRecord {
  id: string;
  tripId?: string;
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
  bookingStatus: 'Confirmed' | 'Pending' | 'Upcoming' | 'Completed' | 'Cancelled' | 'Refunded';
  cancellationPolicy?: string;
  invoiceNumber?: string;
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

export interface PaymentMethodEntry {
  id: string;
  type: 'upi' | 'card' | 'netbanking' | 'wallet';
  label: string;
  maskedDetail: string;
  provider: string;
  expiryOrMeta?: string;
  isDefault: boolean;
}

export interface WalletTransactionEntry {
  id: string;
  kind: 'booking_payment' | 'refund' | 'wallet_credit' | 'promo_credit' | 'coupon_discount';
  description: string;
  amount: number;
  direction: 'credit' | 'debit';
  status: 'Completed' | 'Pending' | 'Refunded';
  invoiceRef: string;
  createdAt: string;
}

export interface WalletSummary {
  cashBalance: number;
  promoBalance: number;
  travelPoints: number;
}

export interface CouponOffer {
  code: string;
  title: string;
  discountLabel: string;
  minBookingAmount: number;
  category: string;
  expiresAt: string;
  terms: string;
}

export interface ReviewContribution {
  id: string;
  destination: string;
  itemTitle: string;
  rating: number;
  comment: string;
  date: string;
  photos: string[];
  helpfulVotes: number;
}

export interface SupportTicketEntry {
  id: string;
  subject: string;
  category: string;
  bookingRef?: string;
  status: 'Open' | 'Waiting' | 'Resolved';
  updatedAt: string;
  lastMessage: string;
}

export interface AccountActivityEntry {
  id: string;
  action: string;
  detail: string;
  category: 'trip' | 'wishlist' | 'payment' | 'review' | 'profile' | 'security';
  timestamp: string;
}

export interface SecuritySessionEntry {
  id: string;
  browser: string;
  os: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export const TRAVEL_STYLE_OPTIONS: {
  id: TravelStyleOption;
  label: string;
  hint: string;
}[] = [
  { id: 'Adventure', label: 'Adventure', hint: 'Rapids, bungee & high passes' },
  { id: 'Relaxation', label: 'Relaxation', hint: 'Slow mornings & quiet retreats' },
  { id: 'Luxury', label: 'Luxury', hint: 'Heritage palaces & spa retreats' },
  { id: 'Budget', label: 'Budget', hint: 'High value under ₹5,000/day' },
  { id: 'Backpacking', label: 'Backpacking', hint: 'Hostels, buses & local eats' },
  { id: 'Family', label: 'Family', hint: 'Comfortable pacing & verified hosts' },
  { id: 'Solo', label: 'Solo', hint: 'Flexible trails & social stays' },
  { id: 'Couple', label: 'Couple', hint: 'Scenic retreats & quiet mornings' },
  { id: 'Group', label: 'Group', hint: 'Shared camps & road expeditions' },
  { id: 'Nature', label: 'Nature', hint: 'Valleys, lakes & alpine forests' },
  { id: 'Spiritual', label: 'Spiritual', hint: 'Ghats, yoga & monastery trails' },
  { id: 'Cultural', label: 'Cultural', hint: 'Local crafts, forts & food walks' },
];

export const ACTIVITY_OPTIONS: ActivityPreferenceOption[] = [
  'Trekking',
  'Rafting',
  'Camping',
  'Bungee jumping',
  'Paragliding',
  'Scuba diving',
  'Sightseeing',
  'Food experiences',
  'Photography',
  'Wellness',
  'Wildlife',
  'Mountains',
];

export const ACCOMMODATION_OPTIONS: AccommodationPreference[] = [
  'Hostel',
  'Homestay',
  'Hotel',
  'Resort',
  'Luxury',
];
