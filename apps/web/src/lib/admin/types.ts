import { AdminRole } from '@/lib/auth/types';

export type PublishStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
export type ProviderStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'REJECTED';
export type BookingLifecycleStatus =
  | 'ENQUIRY'
  | 'PROVIDER_PENDING'
  | 'ACCEPTED'
  | 'PAYMENT_PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'REFUND_PENDING'
  | 'REFUNDED';

export interface TimelineEvent {
  timestamp: string;
  label: string;
  actor: string;
}

export interface AdminCustomer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  status: 'ACTIVE' | 'INACTIVE';
  bookingsCount: number;
  enquiriesCount: number;
  savedTripsCount: number;
  reviewsCount: number;
  totalSpent: number;
  refundsTotal: number;
  couponsUsed: string[];
  internalNotes: string;
  joinedAt: string;
  lastActiveAt: string;
}

export interface AdminProvider {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  location: string;
  category: string;
  services: string[];
  description: string;
  documents: { label: string; refNo: string; verified: boolean }[];
  bankAccountSummary: string;
  commissionOverridePct?: number;
  listingsCount: number;
  bookingsCount: number;
  revenue: number;
  rating: number;
  status: ProviderStatus;
  notes: string;
  appliedAt: string;
}

export interface AdminDestination {
  id: string;
  slug: string;
  name: string;
  region: string;
  state: string;
  category: string;
  days: string;
  budgetApprox: string;
  bestTime: string;
  coordinates: string;
  heroImage: string;
  gallery: string[];
  description: string;
  highlights: string[];
  featured: boolean;
  popular: boolean;
  sortOrder: number;
  inTripBuilder: boolean;
  seoTitle: string;
  seoDescription: string;
  status: PublishStatus;
}

export interface AdminActivity {
  id: string;
  slug: string;
  name: string;
  category: string;
  destination: string;
  providerName: string;
  description: string;
  image: string;
  price: number;
  discountPct: number;
  duration: string;
  capacity: number;
  available: boolean;
  minAge: number;
  difficulty: string;
  safetyInfo: string;
  meetingPoint: string;
  cancellationPolicy: string;
  featured: boolean;
  inTripBuilder: boolean;
  sortOrder: number;
  status: PublishStatus;
}

export interface AdminHotel {
  id: string;
  slug: string;
  name: string;
  propertyType: 'Hotel' | 'Homestay' | 'Resort' | 'Hostel' | 'Camp' | 'Villa';
  ownerProvider: string;
  location: string;
  destination: string;
  image: string;
  description: string;
  amenities: string[];
  roomTypes: string[];
  roomCapacity: number;
  pricePerNight: number;
  available: boolean;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  contactPhone: string;
  rating: number;
  verified: boolean;
  featured: boolean;
  inTripBuilder: boolean;
  status: 'PENDING_APPROVAL' | PublishStatus;
}

export interface AdminPackageDay {
  dayNumber: number;
  title: string;
  summary: string;
}

export interface AdminPackage {
  id: string;
  slug: string;
  name: string;
  destination: string;
  durationLabel: string;
  image: string;
  description: string;
  price: number;
  discountPct: number;
  activitiesIncluded: string[];
  hotelsIncluded: string[];
  transportIncluded: string;
  inclusions: string[];
  exclusions: string[];
  pickupDrop: string;
  itinerary: AdminPackageDay[];
  available: boolean;
  cancellationPolicy: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  inTripBuilder: boolean;
  status: PublishStatus;
}

export interface AdminBooking {
  id: string;
  bookingRef: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  providerName: string;
  destination: string;
  serviceTitle: string;
  serviceType: 'STAY' | 'ACTIVITY' | 'PACKAGE';
  date: string;
  quantity: number;
  basePrice: number;
  discount: number;
  taxes: number;
  platformFee: number;
  totalAmount: number;
  paymentStatus: 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  bookingStatus: BookingLifecycleStatus;
  providerResponse: string;
  internalNotes: string;
  timeline: TimelineEvent[];
  createdAt: string;
}

export interface AdminEnquiry {
  id: string;
  enquiryRef: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  providerId: string;
  providerName: string;
  serviceTitle: string;
  destination: string;
  requestedDate: string;
  guests: number;
  requestedDetails: string;
  providerResponse: string;
  responseDeadline: string;
  status: 'OPEN' | 'PROVIDER_PENDING' | 'ACCEPTED' | 'REJECTED' | 'CONVERTED';
  adminNotes: string;
  createdAt: string;
}

export interface AdminPayment {
  id: string;
  transactionId: string;
  bookingRef: string;
  customerName: string;
  amount: number;
  gateway: 'Razorpay' | 'Stripe';
  method: string;
  commission: number;
  taxes: number;
  refundAmount: number;
  status: 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  createdAt: string;
}

export interface AdminPayout {
  id: string;
  providerId: string;
  providerName: string;
  grossAmount: number;
  commissionFee: number;
  refundDeduction: number;
  netPayable: number;
  transactionRef: string;
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED';
  periodLabel: string;
  settledAt?: string;
}

export interface AdminCommissionRule {
  id: string;
  scopeType: 'PLATFORM_DEFAULT' | 'CATEGORY' | 'PROVIDER' | 'FEE_TAX';
  scopeLabel: string;
  commissionPct: number;
  convenienceFeePct: number;
  gstPct: number;
  active: boolean;
  notes: string;
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  maxDiscount: number;
  minBookingValue: number;
  startDate: string;
  expiryDate: string;
  usageLimit: number;
  perUserLimit: number;
  timesUsed: number;
  applicableDestinations: string[];
  active: boolean;
}

export interface AdminReview {
  id: string;
  authorName: string;
  destination: string;
  serviceTitle: string;
  rating: number;
  comment: string;
  adminReply?: string;
  reportReason?: string;
  status: 'PENDING' | 'APPROVED' | 'HIDDEN' | 'REPORTED';
  createdAt: string;
}

export interface AdminCmsConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroCtaHref: string;
  announcementBanner: {
    enabled: boolean;
    text: string;
    linkHref: string;
    linkLabel: string;
    status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'UNPUBLISHED';
  };
  sections: {
    id: string;
    key: 'destinations' | 'adventures' | 'stays' | 'experiences' | 'reviews';
    label: string;
    visible: boolean;
    order: number;
    status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'UNPUBLISHED';
  }[];
  pages: {
    id: string;
    slug: string;
    title: string;
    seoTitle: string;
    seoDescription: string;
    summary: string;
    status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'UNPUBLISHED';
    updatedAt: string;
  }[];
}

export interface AdminMediaAsset {
  id: string;
  title: string;
  url: string;
  type: 'IMAGE' | 'VIDEO' | 'LOGO' | 'BANNER';
  category: string;
  dimensions: string;
  uploadedAt: string;
}

export interface AdminSupportTicket {
  id: string;
  ticketRef: string;
  customerName: string;
  customerEmail: string;
  bookingRef?: string;
  category: 'BOOKING' | 'PAYMENT' | 'REFUND' | 'SAFETY' | 'ACCOUNT';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assignedAdmin: string;
  messages: { sender: string; body: string; at: string }[];
  internalNotes: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CUSTOMER' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
}

export interface AdminNotificationTemplate {
  id: string;
  eventKey: string;
  label: string;
  channel: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'ALL';
  subject: string;
  body: string;
  active: boolean;
}

export interface AdminStaffUser {
  id: string;
  fullName: string;
  email: string;
  adminRole: AdminRole;
  active: boolean;
  mfaEnabled: boolean;
  lastActiveAt: string;
}

export interface AdminAuditLog {
  id: string;
  actor: string;
  actorRole: AdminRole | string;
  action: string;
  entity: string;
  entityId: string;
  oldValue?: string;
  newValue?: string;
  ipInfo?: string;
  timestamp: string;
}

export interface AdminSystemSettings {
  general: {
    siteName: string;
    supportEmail: string;
    supportPhone: string;
    address: string;
    instagramUrl: string;
  };
  booking: {
    enquiryTimeoutHours: number;
    autoCancelUnpaidMinutes: number;
    freeCancellationWindowHours: number;
  };
  payments: {
    defaultCurrency: string;
    primaryGateway: string;
    platformCommissionPct: number;
    convenienceFeePct: number;
    gstPct: number;
  };
  notifications: {
    emailEnabled: boolean;
    smsEnabled: boolean;
    whatsappEnabled: boolean;
  };
  seo: {
    globalTitle: string;
    globalDescription: string;
    sitemapEnabled: boolean;
  };
  maintenance: {
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
}
