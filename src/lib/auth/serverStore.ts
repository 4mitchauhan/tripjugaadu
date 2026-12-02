import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual,
} from 'crypto';
import {
  AdminRole,
  OtpPurpose,
  PublicUser,
  TravellerPreferences,
  TravellerProfile,
  UserRole,
} from './types';
import {
  isStrongPassword,
  normalizePhone,
  splitFullName,
  validateEmail,
  validatePhone,
} from './validation';
import {
  loadAuthUsersFromPg,
  syncAuthUsersToPg,
} from '@/lib/db/marketplacePostgres';

export const SESSION_COOKIE_NAME = 'tj_session';
export const OTP_COOKIE_NAME = 'tj_otp_challenge';
const SESSION_TTL_SHORT_SEC = 60 * 60 * 12; // 12 hours when Remember Me is off
const SESSION_TTL_LONG_SEC = 60 * 60 * 24 * 30; // 30 days when Remember Me is on
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

interface InternalUserRecord {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  adminRole?: AdminRole;
  avatarUrl: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  onboardingCompleted: boolean;
  sessionVersion: number;
  profile: TravellerProfile;
  preferences: TravellerPreferences;
  createdAt: string;
}

interface OtpChallenge {
  identifier: string;
  channel: 'email' | 'phone';
  purpose: OtpPurpose;
  code: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

interface ResetTokenEntry {
  token: string;
  userId: string;
  expiresAt: number;
  used: boolean;
}

interface AttemptRecord {
  count: number;
  lockedUntil: number;
}

interface AuthMemoryStore {
  secret: string;
  users: InternalUserRecord[];
  otps: Map<string, OtpChallenge>;
  resetTokens: Map<string, ResetTokenEntry>;
  failedAttempts: Map<string, AttemptRecord>;
}

const globalForAuth = globalThis as typeof globalThis & {
  __tjAuthMemoryStore?: AuthMemoryStore;
};

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  try {
    const keyBuf = Buffer.from(key, 'hex');
    const derivedBuf = scryptSync(password, salt, 64);
    return keyBuf.length === derivedBuf.length && timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

let staffSyncedInModule = false;

function getStore(): AuthMemoryStore {
  const secret =
    process.env.AUTH_SESSION_SECRET ||
    process.env.JWT_SECRET ||
    'tj-local-dev-hmac-secret-rotate-in-prod-9f2c4a';

  const seededUsers: InternalUserRecord[] = [
    {
      id: 'usr-amit-01',
      fullName: 'Amit Sharma',
      firstName: 'Amit',
      lastName: 'Sharma',
      email: 'amit@tripjugaadu.com',
      phone: '+919876543210',
      passwordHash: hashPassword('password123'),
      role: 'USER',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: {
        city: 'Dehradun',
        state: 'Uttarakhand',
        country: 'India',
        emergencyContact: '+91 98111 22334',
        bio: 'Himalayan trails, river rapids & slow heritage stays.',
      },
      preferences: {
        travelStyles: ['Adventure', 'Friends', 'Backpacking'],
        preferredActivities: ['Adventure', 'Trekking', 'Camping', 'Water sports'],
        preferredDestinations: ['Rishikesh', 'Manali', 'Ladakh', 'Goa'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-01T00:00:00.000Z',
    },
    {
      id: 'usr-provider-01',
      fullName: 'Vikram Negi',
      firstName: 'Vikram',
      lastName: 'Negi',
      email: 'operator@himalayaexpeditions.com',
      phone: '+919876500001',
      passwordHash: hashPassword('providerpass123'),
      role: 'PROVIDER',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: {
        city: 'Rishikesh',
        state: 'Uttarakhand',
        country: 'India',
      },
      preferences: {
        travelStyles: ['Adventure'],
        preferredActivities: ['Water sports', 'Camping'],
        preferredDestinations: ['Rishikesh'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-01T00:00:00.000Z',
    },
    {
      id: 'adm-super-01',
      fullName: 'Amit Chauhan',
      firstName: 'Amit',
      lastName: 'Chauhan',
      email: 'admin@tripjugaadu.com',
      phone: '+919800000001',
      passwordHash: hashPassword('adminpass123'),
      role: 'ADMIN',
      adminRole: 'SUPER_ADMIN',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: { city: 'Dehradun', state: 'Uttarakhand', country: 'India' },
      preferences: {
        travelStyles: ['Adventure'],
        preferredActivities: ['Adventure'],
        preferredDestinations: ['Rishikesh'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-01T00:00:00.000Z',
    },
    {
      id: 'adm-ops-01',
      fullName: 'Rohan Mehta',
      firstName: 'Rohan',
      lastName: 'Mehta',
      email: 'ops@tripjugaadu.com',
      phone: '+919800000002',
      passwordHash: hashPassword('opspass123'),
      role: 'ADMIN',
      adminRole: 'OPERATIONS_ADMIN',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: { city: 'Rishikesh', state: 'Uttarakhand', country: 'India' },
      preferences: {
        travelStyles: ['Adventure'],
        preferredActivities: ['Trekking'],
        preferredDestinations: ['Manali'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-02T00:00:00.000Z',
    },
    {
      id: 'adm-fin-01',
      fullName: 'Neha Bansal',
      firstName: 'Neha',
      lastName: 'Bansal',
      email: 'finance@tripjugaadu.com',
      phone: '+919800000003',
      passwordHash: hashPassword('finpass123'),
      role: 'ADMIN',
      adminRole: 'FINANCE_ADMIN',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: { city: 'Gurugram', state: 'Haryana', country: 'India' },
      preferences: {
        travelStyles: ['Luxury'],
        preferredActivities: ['Cultural travel'],
        preferredDestinations: ['Goa'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-03T00:00:00.000Z',
    },
    {
      id: 'adm-content-01',
      fullName: 'Kavya Nair',
      firstName: 'Kavya',
      lastName: 'Nair',
      email: 'content@tripjugaadu.com',
      phone: '+919800000004',
      passwordHash: hashPassword('contentpass123'),
      role: 'ADMIN',
      adminRole: 'CONTENT_ADMIN',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: { city: 'Kochi', state: 'Kerala', country: 'India' },
      preferences: {
        travelStyles: ['Solo'],
        preferredActivities: ['Mountains', 'Cultural travel'],
        preferredDestinations: ['Ladakh'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-04T00:00:00.000Z',
    },
    {
      id: 'adm-support-01',
      fullName: 'Arjun Joshi',
      firstName: 'Arjun',
      lastName: 'Joshi',
      email: 'support@tripjugaadu.com',
      phone: '+919800000005',
      passwordHash: hashPassword('supportpass123'),
      role: 'ADMIN',
      adminRole: 'SUPPORT_ADMIN',
      avatarUrl: null,
      isEmailVerified: true,
      isPhoneVerified: true,
      onboardingCompleted: true,
      sessionVersion: 1,
      profile: { city: 'Jaipur', state: 'Rajasthan', country: 'India' },
      preferences: {
        travelStyles: ['Family'],
        preferredActivities: ['Beaches'],
        preferredDestinations: ['Goa'],
        notificationsEnabled: true,
        marketingEmails: false,
        tripReminders: true,
      },
      createdAt: '2026-10-05T00:00:00.000Z',
    },
  ];

  if (globalForAuth.__tjAuthMemoryStore) {
    if (!staffSyncedInModule) {
      const existing = globalForAuth.__tjAuthMemoryStore;
      for (const seed of seededUsers) {
        const match = existing.users.find(
          (u) =>
            u.id === seed.id ||
            u.email.toLowerCase() === seed.email.toLowerCase()
        );
        if (!match) {
          existing.users.push(seed);
        } else if (seed.role === 'ADMIN') {
          match.role = 'ADMIN';
          match.adminRole = match.adminRole || seed.adminRole;
        }
      }
      staffSyncedInModule = true;
    }
    return globalForAuth.__tjAuthMemoryStore;
  }

  staffSyncedInModule = true;
  globalForAuth.__tjAuthMemoryStore = {
    secret,
    users: seededUsers,
    otps: new Map(),
    resetTokens: new Map(),
    failedAttempts: new Map(),
  };

  return globalForAuth.__tjAuthMemoryStore;
}

export function sanitizeUser(record: InternalUserRecord): PublicUser {
  return {
    id: record.id,
    fullName: record.fullName,
    firstName: record.firstName,
    lastName: record.lastName,
    email: record.email,
    phone: record.phone,
    role: record.role,
    adminRole: record.adminRole,
    avatarUrl: record.avatarUrl,
    isEmailVerified: record.isEmailVerified,
    isPhoneVerified: record.isPhoneVerified,
    onboardingCompleted: record.onboardingCompleted,
    profile: { ...record.profile },
    preferences: {
      ...record.preferences,
      travelStyles: [...record.preferences.travelStyles],
      preferredActivities: [...record.preferences.preferredActivities],
      preferredDestinations: [...record.preferences.preferredDestinations],
    },
    createdAt: record.createdAt,
  };
}

interface SessionPayload {
  sub: string;
  sv: number;
  exp: number;
}

export function createSignedSessionToken(
  user: InternalUserRecord,
  rememberMe: boolean
): { token: string; maxAgeSec: number } {
  const store = getStore();
  const maxAgeSec = rememberMe ? SESSION_TTL_LONG_SEC : SESSION_TTL_SHORT_SEC;
  const payload: SessionPayload = {
    sub: user.id,
    sv: user.sessionVersion,
    exp: Math.floor(Date.now() / 1000) + maxAgeSec,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = createHmac('sha256', store.secret)
    .update(encodedPayload)
    .digest('base64url');
  return {
    token: `${encodedPayload}.${signature}`,
    maxAgeSec,
  };
}

export function verifySignedSessionToken(token?: string | null): PublicUser | null {
  if (!token || !token.includes('.')) return null;
  const store = getStore();
  const [encodedPayload, providedSig] = token.split('.');
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = createHmac('sha256', store.secret)
    .update(encodedPayload)
    .digest('base64url');

  const sigA = Buffer.from(providedSig);
  const sigB = Buffer.from(expectedSig);
  if (sigA.length !== sigB.length || !timingSafeEqual(sigA, sigB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;

    if (!parsed.sub || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    const user = store.users.find((u) => u.id === parsed.sub);
    if (!user || user.sessionVersion !== parsed.sv) {
      return null;
    }

    return sanitizeUser(user);
  } catch {
    return null;
  }
}

export function findUserByIdentifier(identifier: string): InternalUserRecord | undefined {
  const store = getStore();
  const trimmed = identifier.trim();
  if (!trimmed) return undefined;

  if (trimmed.includes('@')) {
    const emailLower = trimmed.toLowerCase();
    return store.users.find((u) => u.email.toLowerCase() === emailLower);
  }

  const normalized = normalizePhone(trimmed);
  return store.users.find((u) => normalizePhone(u.phone) === normalized);
}

export function getInternalUserById(userId: string): InternalUserRecord | undefined {
  return getStore().users.find((u) => u.id === userId);
}

function checkRateLimit(key: string): { locked: boolean; retryAfterMinutes?: number } {
  const store = getStore();
  const entry = store.failedAttempts.get(key);
  if (!entry) return { locked: false };
  if (entry.lockedUntil > Date.now()) {
    const mins = Math.max(1, Math.ceil((entry.lockedUntil - Date.now()) / 60000));
    return { locked: true, retryAfterMinutes: mins };
  }
  if (entry.lockedUntil > 0 && entry.lockedUntil <= Date.now()) {
    store.failedAttempts.delete(key);
  }
  return { locked: false };
}

function recordFailure(key: string): { locked: boolean; retryAfterMinutes?: number } {
  const store = getStore();
  const current = store.failedAttempts.get(key) || { count: 0, lockedUntil: 0 };
  const nextCount = current.count + 1;
  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_MS;
    store.failedAttempts.set(key, { count: nextCount, lockedUntil });
    return { locked: true, retryAfterMinutes: 15 };
  }
  store.failedAttempts.set(key, { count: nextCount, lockedUntil: 0 });
  return { locked: false };
}

function clearFailures(key: string) {
  getStore().failedAttempts.delete(key);
}

export function authenticateWithPassword(params: {
  identifier: string;
  password: string;
  rememberMe?: boolean;
}):
  | { ok: true; user: PublicUser; token: string; maxAgeSec: number }
  | { ok: false; code: string; message: string; status: number } {
  const idKey = params.identifier.trim().toLowerCase();
  if (!idKey || !params.password) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Please enter your email or mobile number and password.',
      status: 400,
    };
  }

  const lockStatus = checkRateLimit(`pw:${idKey}`);
  if (lockStatus.locked) {
    return {
      ok: false,
      code: 'ACCOUNT_LOCKED',
      message: `Too many sign-in attempts. Please wait ${lockStatus.retryAfterMinutes} minute(s) before trying again.`,
      status: 429,
    };
  }

  const user = findUserByIdentifier(params.identifier);
  if (!user) {
    recordFailure(`pw:${idKey}`);
    return {
      ok: false,
      code: 'ACCOUNT_NOT_FOUND',
      message: 'No TripJugaadu account found matching that email or phone number.',
      status: 401,
    };
  }

  if (!verifyPassword(params.password, user.passwordHash)) {
    const lock = recordFailure(`pw:${idKey}`);
    if (lock.locked) {
      return {
        ok: false,
        code: 'ACCOUNT_LOCKED',
        message: `Too many failed attempts. Account sign-in temporarily restricted for ${lock.retryAfterMinutes} minutes.`,
        status: 429,
      };
    }
    return {
      ok: false,
      code: 'INCORRECT_PASSWORD',
      message: 'Incorrect password. Please try again or reset your password.',
      status: 401,
    };
  }

  clearFailures(`pw:${idKey}`);

  const { token, maxAgeSec } = createSignedSessionToken(
    user,
    Boolean(params.rememberMe)
  );

  return {
    ok: true,
    user: sanitizeUser(user),
    token,
    maxAgeSec,
  };
}

interface SignedOtpPayload {
  id: string;
  ch: 'email' | 'phone';
  p: OtpPurpose;
  h: string;
  exp: number;
}

interface SignedResetPayload {
  sub: string;
  sv: number;
  jti: string;
  exp: number;
}

function hashOtpCode(code: string): string {
  return createHash('sha256').update(code.trim()).digest('hex');
}

function signPayload(payload: object, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedPayload<T>(token: string | null | undefined, secret: string): T | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigA = Buffer.from(providedSig);
  const sigB = Buffer.from(expectedSig);
  if (sigA.length !== sigB.length || !timingSafeEqual(sigA, sigB)) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function registerTravellerAccount(params: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}):
  | {
      ok: true;
      user: PublicUser;
      token: string;
      maxAgeSec: number;
      otpCode?: string;
      otpChallengeToken?: string;
      otpPreview?: string;
    }
  | { ok: false; code: string; field?: string; message: string; status: number } {
  const store = getStore();
  const fullName = params.fullName.trim();
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanPhone = normalizePhone(params.phone);

  if (fullName.length < 2) {
    return {
      ok: false,
      code: 'INVALID_NAME',
      field: 'fullName',
      message: 'Please enter your full name.',
      status: 400,
    };
  }

  if (!validateEmail(cleanEmail)) {
    return {
      ok: false,
      code: 'INVALID_EMAIL',
      field: 'email',
      message: 'Please enter a valid email address.',
      status: 400,
    };
  }

  if (!validatePhone(cleanPhone)) {
    return {
      ok: false,
      code: 'INVALID_PHONE',
      field: 'phone',
      message: 'Please enter a valid 10-digit Indian mobile number or international format.',
      status: 400,
    };
  }

  if (!isStrongPassword(params.password)) {
    return {
      ok: false,
      code: 'WEAK_PASSWORD',
      field: 'password',
      message: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
      status: 400,
    };
  }

  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return {
      ok: false,
      code: 'DUPLICATE_EMAIL',
      field: 'email',
      message: 'An account with this email already exists. Try signing in instead.',
      status: 409,
    };
  }

  if (store.users.some((u) => normalizePhone(u.phone) === cleanPhone)) {
    return {
      ok: false,
      code: 'DUPLICATE_PHONE',
      field: 'phone',
      message: 'This mobile number is already registered with an account.',
      status: 409,
    };
  }

  const { firstName, lastName } = splitFullName(fullName);

  const newUser: InternalUserRecord = {
    id: `usr-${Date.now()}-${randomBytes(3).toString('hex')}`,
    fullName,
    firstName,
    lastName,
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash: hashPassword(params.password),
    role: 'USER',
    avatarUrl: null,
    isEmailVerified: false,
    isPhoneVerified: false,
    onboardingCompleted: false,
    sessionVersion: 1,
    profile: {
      city: '',
      state: '',
      country: 'India',
    },
    preferences: {
      travelStyles: [],
      preferredActivities: [],
      preferredDestinations: [],
      notificationsEnabled: true,
      marketingEmails: false,
      tripReminders: true,
    },
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);

  const otpRes = issueOtpChallenge({
    identifier: cleanEmail,
    channel: 'email',
    purpose: 'signup',
  });

  const { token, maxAgeSec } = createSignedSessionToken(newUser, true);

  return {
    ok: true,
    user: sanitizeUser(newUser),
    token,
    maxAgeSec,
    otpCode: otpRes.ok ? otpRes.code : undefined,
    otpChallengeToken: otpRes.ok ? otpRes.challengeToken : undefined,
    otpPreview: otpRes.ok ? otpRes.devOtpPreview : undefined,
  };
}

export function issueOtpChallenge(params: {
  identifier: string;
  channel: 'email' | 'phone';
  purpose: OtpPurpose;
}):
  | {
      ok: true;
      expiresInSec: number;
      code: string;
      challengeToken: string;
      devOtpPreview?: string;
    }
  | { ok: false; code: string; message: string; status: number } {
  const store = getStore();
  const normalizedId =
    params.channel === 'email'
      ? params.identifier.trim().toLowerCase()
      : normalizePhone(params.identifier);

  if (params.channel === 'email' && !validateEmail(normalizedId)) {
    return { ok: false, code: 'INVALID_EMAIL', message: 'Enter a valid email address.', status: 400 };
  }
  if (params.channel === 'phone' && !validatePhone(normalizedId)) {
    return { ok: false, code: 'INVALID_PHONE', message: 'Enter a valid mobile number.', status: 400 };
  }

  const key = `${params.purpose}:${normalizedId}`;
  const existing = store.otps.get(key);
  if (existing && Date.now() - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (Date.now() - existing.lastSentAt)) / 1000);
    return {
      ok: false,
      code: 'COOLDOWN',
      message: `Please wait ${waitSec}s before requesting another code.`,
      status: 429,
    };
  }

  const code = String(randomInt(100000, 1000000));
  const expiresAt = Date.now() + OTP_TTL_MS;
  store.otps.set(key, {
    identifier: normalizedId,
    channel: params.channel,
    purpose: params.purpose,
    code,
    expiresAt,
    lastSentAt: Date.now(),
    attempts: 0,
  });

  const challengeToken = signPayload(
    {
      id: normalizedId,
      ch: params.channel,
      p: params.purpose,
      h: hashOtpCode(code),
      exp: expiresAt,
    } satisfies SignedOtpPayload,
    store.secret
  );

  return {
    ok: true,
    expiresInSec: Math.floor(OTP_TTL_MS / 1000),
    code,
    challengeToken,
    devOtpPreview: process.env.NODE_ENV !== 'production' ? code : undefined,
  };
}

export function verifyOtpChallenge(params: {
  identifier: string;
  channel: 'email' | 'phone';
  purpose: OtpPurpose;
  code: string;
  rememberMe?: boolean;
  challengeToken?: string | null;
}):
  | {
      ok: true;
      user?: PublicUser;
      token?: string;
      maxAgeSec?: number;
      resetToken?: string;
    }
  | { ok: false; code: string; message: string; status: number } {
  const store = getStore();
  const normalizedId =
    params.channel === 'email'
      ? params.identifier.trim().toLowerCase()
      : normalizePhone(params.identifier);

  const key = `${params.purpose}:${normalizedId}`;
  const challenge = store.otps.get(key);

  if (challenge) {
    if (challenge.expiresAt < Date.now()) {
      store.otps.delete(key);
      return {
        ok: false,
        code: 'OTP_EXPIRED',
        message: 'This OTP has expired. Request a new code to continue.',
        status: 400,
      };
    }

    if (challenge.attempts >= MAX_FAILED_ATTEMPTS) {
      store.otps.delete(key);
      return {
        ok: false,
        code: 'OTP_ATTEMPTS_EXCEEDED',
        message: 'Maximum OTP attempts exceeded. Please request a fresh code.',
        status: 429,
      };
    }

    if (challenge.code !== params.code.trim()) {
      challenge.attempts += 1;
      return {
        ok: false,
        code: 'INVALID_OTP',
        message: 'Incorrect verification code. Double-check the 6 digits and retry.',
        status: 400,
      };
    }

    store.otps.delete(key);
  } else {
    const signed = verifySignedPayload<SignedOtpPayload>(params.challengeToken, store.secret);
    if (!signed || signed.id !== normalizedId || signed.ch !== params.channel || signed.p !== params.purpose) {
      return {
        ok: false,
        code: 'OTP_NOT_FOUND',
        message: 'Verification code not found. Please request a new OTP.',
        status: 400,
      };
    }
    if (signed.exp < Date.now()) {
      return {
        ok: false,
        code: 'OTP_EXPIRED',
        message: 'This OTP has expired. Request a new code to continue.',
        status: 400,
      };
    }
    const providedHash = Buffer.from(hashOtpCode(params.code), 'hex');
    const expectedHash = Buffer.from(signed.h, 'hex');
    if (providedHash.length !== expectedHash.length || !timingSafeEqual(providedHash, expectedHash)) {
      return {
        ok: false,
        code: 'INVALID_OTP',
        message: 'Incorrect verification code. Double-check the 6 digits and retry.',
        status: 400,
      };
    }
  }

  const user = findUserByIdentifier(normalizedId);

  if (params.purpose === 'reset') {
    if (!user) {
      return {
        ok: false,
        code: 'INVALID_RESET',
        message: 'Unable to reset password for this identifier.',
        status: 400,
      };
    }
    const expiresAt = Date.now() + RESET_TTL_MS;
    const resetToken = signPayload(
      {
        sub: user.id,
        sv: user.sessionVersion,
        jti: randomBytes(12).toString('hex'),
        exp: expiresAt,
      } satisfies SignedResetPayload,
      store.secret
    );
    store.resetTokens.set(resetToken, {
      token: resetToken,
      userId: user.id,
      expiresAt,
      used: false,
    });
    return { ok: true, resetToken };
  }

  if (!user) {
    return {
      ok: false,
      code: 'ACCOUNT_NOT_FOUND',
      message: 'No account found with this mobile number or email. Create an account first.',
      status: 404,
    };
  }

  if (params.channel === 'email' || params.purpose === 'verify_email') {
    user.isEmailVerified = true;
  }
  if (params.channel === 'phone' || params.purpose === 'verify_phone') {
    user.isPhoneVerified = true;
  }

  const { token, maxAgeSec } = createSignedSessionToken(user, Boolean(params.rememberMe));
  return {
    ok: true,
    user: sanitizeUser(user),
    token,
    maxAgeSec,
  };
}

export function completePasswordReset(params: {
  resetToken: string;
  newPassword: string;
}): { ok: true } | { ok: false; code: string; message: string; status: number } {
  const store = getStore();
  const rawToken = params.resetToken.trim();
  const entry = store.resetTokens.get(rawToken);
  let targetUserId: string | null = null;

  if (entry) {
    if (entry.used) {
      return {
        ok: false,
        code: 'INVALID_RESET_TOKEN',
        message: 'This reset link or verification token is invalid or has already been used.',
        status: 400,
      };
    }
    if (entry.expiresAt < Date.now()) {
      store.resetTokens.delete(entry.token);
      return {
        ok: false,
        code: 'EXPIRED_RESET_TOKEN',
        message: 'This password reset session has expired. Please start a new reset request.',
        status: 400,
      };
    }
    targetUserId = entry.userId;
  } else {
    const signed = verifySignedPayload<SignedResetPayload>(rawToken, store.secret);
    if (!signed || !signed.sub) {
      return {
        ok: false,
        code: 'INVALID_RESET_TOKEN',
        message: 'This reset link or verification token is invalid or has already been used.',
        status: 400,
      };
    }
    if (signed.exp < Date.now()) {
      return {
        ok: false,
        code: 'EXPIRED_RESET_TOKEN',
        message: 'This password reset session has expired. Please start a new reset request.',
        status: 400,
      };
    }
    const signedUser = store.users.find((u) => u.id === signed.sub);
    if (!signedUser || signedUser.sessionVersion !== signed.sv) {
      return {
        ok: false,
        code: 'INVALID_RESET_TOKEN',
        message: 'This reset link or verification token is invalid or has already been used.',
        status: 400,
      };
    }
    targetUserId = signedUser.id;
  }

  if (!isStrongPassword(params.newPassword)) {
    return {
      ok: false,
      code: 'WEAK_PASSWORD',
      message: 'New password must be at least 8 characters with uppercase, lowercase, and a number.',
      status: 400,
    };
  }

  const user = store.users.find((u) => u.id === targetUserId);
  if (!user) {
    return {
      ok: false,
      code: 'USER_NOT_FOUND',
      message: 'Unable to complete password reset.',
      status: 404,
    };
  }

  user.passwordHash = hashPassword(params.newPassword);
  user.sessionVersion += 1; // Invalidate old sessions & any prior signed reset tokens
  if (entry) {
    entry.used = true;
  }
  clearFailures(`pw:${user.email.toLowerCase()}`);
  clearFailures(`pw:${normalizePhone(user.phone).toLowerCase()}`);

  return { ok: true };
}

export function updateUserAccount(
  userId: string,
  updates: {
    fullName?: string;
    phone?: string;
    avatarUrl?: string | null;
    onboardingCompleted?: boolean;
    profile?: Partial<TravellerProfile>;
    preferences?: Partial<TravellerPreferences>;
  }
): { ok: true; user: PublicUser } | { ok: false; message: string; status: number } {
  const user = getInternalUserById(userId);
  if (!user) {
    return { ok: false, message: 'Session not found.', status: 404 };
  }

  if (typeof updates.fullName === 'string' && updates.fullName.trim().length >= 2) {
    const cleanName = updates.fullName.trim();
    const { firstName, lastName } = splitFullName(cleanName);
    user.fullName = cleanName;
    user.firstName = firstName;
    user.lastName = lastName;
  }

  if (typeof updates.phone === 'string' && updates.phone.trim()) {
    const normalized = normalizePhone(updates.phone);
    if (!validatePhone(normalized)) {
      return { ok: false, message: 'Invalid phone number format.', status: 400 };
    }
    if (normalized !== normalizePhone(user.phone)) {
      user.phone = normalized;
      user.isPhoneVerified = false;
    }
  }

  if (updates.avatarUrl !== undefined) {
    user.avatarUrl = updates.avatarUrl;
  }

  if (typeof updates.onboardingCompleted === 'boolean') {
    user.onboardingCompleted = updates.onboardingCompleted;
  }

  if (updates.profile) {
    user.profile = { ...user.profile, ...updates.profile };
  }

  if (updates.preferences) {
    user.preferences = { ...user.preferences, ...updates.preferences };
  }

  return { ok: true, user: sanitizeUser(user) };
}

export function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): { ok: true } | { ok: false; message: string; status: number } {
  const user = getInternalUserById(userId);
  if (!user) return { ok: false, message: 'Account not found.', status: 404 };

  if (!verifyPassword(currentPassword, user.passwordHash)) {
    return { ok: false, message: 'Current password is incorrect.', status: 401 };
  }

  if (!isStrongPassword(newPassword)) {
    return {
      ok: false,
      message: 'New password must be 8+ characters with uppercase, lowercase, and a number.',
      status: 400,
    };
  }

  user.passwordHash = hashPassword(newPassword);
  return { ok: true };
}

export function invalidateAllUserSessions(userId: string): boolean {
  const user = getInternalUserById(userId);
  if (!user) return false;
  user.sessionVersion += 1;
  return true;
}

export function deleteUserAccount(
  userId: string,
  confirmPassword: string
): { ok: true } | { ok: false; message: string; status: number } {
  const store = getStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { ok: false, message: 'Account not found.', status: 404 };

  const user = store.users[idx];
  if (!verifyPassword(confirmPassword, user.passwordHash)) {
    return { ok: false, message: 'Incorrect password confirmation.', status: 401 };
  }

  store.users.splice(idx, 1);
  return { ok: true };
}

let pgAuthHydrated = false;

export async function ensureAuthHydrated(): Promise<void> {
  const store = getStore();
  if (pgAuthHydrated) return;
  pgAuthHydrated = true;

  const pgUsers = await loadAuthUsersFromPg();
  if (Array.isArray(pgUsers) && pgUsers.length > 0) {
    const typed = pgUsers as InternalUserRecord[];
    for (const u of typed) {
      const existing = store.users.find(
        (cur) => cur.id === u.id || cur.email.toLowerCase() === u.email.toLowerCase()
      );
      if (!existing) {
        store.users.push(u);
      }
    }
  } else {
    await syncAuthUsersToPg(store.users);
  }
}

export async function persistAuthUsersAsync(): Promise<void> {
  const store = getStore();
  await syncAuthUsersToPg(store.users);
}
