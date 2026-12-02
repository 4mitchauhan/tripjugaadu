# TripJugaadu — Phase 0 Read-Only Audit Report (`AUDIT.md`)

**Audit Date:** 2026-12-02  
**Scope:** Full read-only repository audit before Phase 1 edits.  
**Repository:** `c:\Users\Amit\OneDrive\Desktop\tripjugaadu` (target deployment: `https://tripjugaadu-one.vercel.app/`)  
**Audit Status:** COMPLETE (no source code modified)

---

## 1. Confirmed Tech Stack & Monorepo Layout

Verified directly from `package.json`, `next.config.ts`, `apps/api/prisma/schema.prisma`, and filesystem layout:

- **Frontend / Web App (Vercel Root `src/`)**:
  - **Framework**: Next.js `^16.4.6` (App Router) + React `19.3.0` + TypeScript `^5`
  - **Styling**: Tailwind CSS `^4` (`@tailwindcss/postcss`) + custom CSS tokens/sheets (`src/styles/*.css`)
  - **Icons / 3D**: `lucide-react`, `three`, `@types/three`
  - **ORM Client**: `@prisma/client@6.19.3` / `prisma@6.19.3`
  - **Deployment Rewrites (`next.config.ts:41-48`)**: `/api/v1/:path*` rewrites to `http://localhost:4000/api/v1/:path*` — meaning **every `/api/v1/*` call fails or hangs in Vercel production** because no NestJS service runs at `localhost:4000` there.
- **Duplicate / Parallel Apps**:
  - `src/` (201 files) and `apps/web/src/` (201 files) exist side-by-side (`package.json` builds root `src/`). Any fix only in `src/` leaves `apps/web/src/` drifted unless consolidated or removed.
  - `apps/api/` contains a separate NestJS backend + `apps/api/prisma/schema.prisma` (659 lines, 35 PostgreSQL models) + 3 spec files (`apps/api/src/app.controller.spec.ts`, `apps/api/test/booking-payment.spec.ts`, `apps/api/test/security-hardening.spec.ts`). Root `src/` has **0 automated tests**.
  - Heavy/legacy artifacts in repo: `public/TripJugaadu_4K_REALISTIC_PRINT_FINAL_150_frames_under_100MB.zip`, `archives/150_frames_8K_JPEG.zip`, `_phase1_prototype/`.

---

## 2. Complete Route Map (Pages & API Routes)

> Root layout `src/app/layout.tsx` is a Server Component (`export const metadata`), wrapping all routes with client providers (`LocaleProvider`, `TripProvider`, `TripCartProvider`, `AuthProvider`, `AccountDataProvider`).  
> **`middleware.ts` / `proxy.ts`**: **DOES NOT EXIST** at `src/middleware.ts`, `src/proxy.ts`, `middleware.ts`, or `proxy.ts`.

### 2.1 Public, Booking & Auth Pages (`src/app/**`)

| Route | File | Rendering Mode | Server Metadata | Route Protection |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | Server Component (`force-dynamic`) | Root only (`layout.tsx`) | Public |
| `/explore` | `src/app/explore/page.tsx` | **Client (`'use client'`)** | Root only | Public (client "Loading Explorer Wall..." fallback) |
| `/destinations` | `src/app/destinations/page.tsx` | Server Component | Root only | Public |
| `/destination/[id]` | `src/app/destination/[id]/page.tsx` | Server Component (`generateStaticParams`, passes props to `'use client'` `DestinationClient`) | **None (`generateMetadata` missing)**; invalid `[id]` falls back to `DESTINATIONS[0]` instead of `notFound()` | Public |
| `/destinations/[id]` | `src/app/destinations/[id]/page.tsx` | Server redirect (`redirect()` — 307 temp unless `permanentRedirect`) | N/A | Public |
| `/adventures` | `src/app/adventures/page.tsx` | **Client (`'use client'`)** | Root only | Public |
| `/adventure/[id]` | `src/app/adventure/[id]/page.tsx` | **Client (`'use client'`)** | **None** | Public |
| `/adventures/[id]` | `src/app/adventures/[id]/page.tsx` | Server redirect | N/A | Public |
| `/stays` | `src/app/stays/page.tsx` | Server Component | Root only | Public |
| `/stay/[id]` | `src/app/stay/[id]/page.tsx` | **Client (`'use client'`)**; invalid `[id]` silently falls back to `STAYS[0]` | **None** | Public |
| `/stays/[id]` | `src/app/stays/[id]/page.tsx` | Server redirect | N/A | Public |
| `/experiences` | `src/app/experiences/page.tsx` | Server Component | Root only | Public |
| `/experience/[id]` | `src/app/experience/[id]/page.tsx` | **Client (`'use client'`)** | **None** | Public |
| `/experiences/[id]` | `src/app/experiences/[id]/page.tsx` | Server redirect | N/A | Public |
| `/search` | `src/app/search/page.tsx` | **Client (`'use client'`)** | Root only | Public |
| `/trip-builder` | `src/app/trip-builder/page.tsx` | **Client (`'use client'`)** | Root only | Public |
| `/itinerary` | `src/app/itinerary/page.tsx` | **Client (`'use client'`)** | Root only | Public |
| `/booking` | `src/app/booking/page.tsx` | **Client (`'use client'`)** | Root only | Public (no auth check) |
| `/checkout` | `src/app/checkout/page.tsx` | **Client (`'use client'`)** | Root only | Public (no auth check, local-only completion) |
| `/confirmation` | `src/app/confirmation/page.tsx` | **Client (`'use client'`)** | Root only (disallowed in `robots.ts`) | Public (queries `/api/v1/bookings/[ref]`) |
| `/offline` | `src/app/offline/page.tsx` | **Client (`'use client'`)** | Root only | Public |
| `/safety` | `src/app/safety/page.tsx` | Server Component | Root only | Public |
| `/help` | `src/app/help/page.tsx` | Server Component | Root only | Public |
| `/cancellation` | `src/app/cancellation/page.tsx` | Server Component | Root only | Public |
| `/terms` | `src/app/terms/page.tsx` | Server Component | Root only | Public |
| `/privacy` | `src/app/privacy/page.tsx` | Server Component | Root only | Public |
| `/login` | `src/app/login/page.tsx` | **Client (`'use client'`)** | Root only (not `noindex`) | Public |
| `/signup` | `src/app/signup/page.tsx` | **Client (`'use client'`)** | Root only (not `noindex`) | Public |
| `/forgot-password` | `src/app/forgot-password/page.tsx` | **Client (`'use client'`)** | Root only (not `noindex`) | Public |
| `/reset-password` | `src/app/reset-password/page.tsx` | **Client (`'use client'`)** | Root only (not `noindex`) | Public |
| `/verify` | `src/app/verify/page.tsx` | **Client (`'use client'`)** | Root only (not `noindex`) | Public |
| `/onboarding` | `src/app/onboarding/page.tsx` | **Client (`'use client'`)** | Root only (not `noindex`) | Client-side auth state only |

### 2.2 Traveler Dashboard, Operator Portal & Admin Console Pages

| Area / Route | File(s) | Rendering Mode | Server Auth Gate | Client Auth Gate | `noindex` Metadata |
|---|---|---|---|---|---|
| `/dashboard` | `src/app/dashboard/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` (`useAuth()`) | Disallowed in `robots.ts` only; no page `robots` meta / header |
| `/trips` | `src/app/trips/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/trips/[id]` | `src/app/trips/[id]/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/bookings` | `src/app/bookings/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/bookings/[id]` | `src/app/bookings/[id]/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/wishlist` | `src/app/wishlist/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/notifications` | `src/app/notifications/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/profile` | `src/app/profile/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/settings` | `src/app/settings/page.tsx` | `'use client'` | **None** | `DashboardShell.tsx` | None |
| `/provider/dashboard` | `src/app/provider/dashboard/page.tsx` | `'use client'` | **None** | **NONE** (unauthenticated access renders mock revenue & auto-logs in with hardcoded creds!) | **None** |
| `/provider/listings` | `src/app/provider/listings/page.tsx` | `'use client'` | **None** | **NONE** (unauthenticated access + auto-login with hardcoded creds!) | **None** |
| `/provider/register` | `src/app/provider/register/page.tsx` | `'use client'` | **None** | Public onboarding | **None** |
| `/admin/login` | `src/app/admin/login/page.tsx` | `'use client'` | **None** | None | Disallowed in `robots.ts` only |
| `/admin` & 21 subroutes (`activities`, `analytics`, `audit-logs`, `bookings`, `cms`, `coupons`, `customers`, `destinations`, `enquiries`, `hotels`, `media`, `notifications`, `packages`, `payments`, `payouts`, `providers`, `reviews`, `settings`, `support`, `trip-builder`, `users`) | `src/app/admin/**/page.tsx` | All **23 pages `'use client'`** | **None** (`middleware.ts` absent; SSR serves HTML shell) | `AdminShell.tsx:123-164` (`Verifying administrator session...` + `ADMIN` check) | Disallowed in `robots.ts` only |

### 2.3 Next.js API Route Handlers (`src/app/api/**`)

| Endpoint | File | Methods | Auth / RBAC Check | Storage / Notes |
|---|---|---|---|---|
| `/api/catalog` | `src/app/api/catalog/route.ts` | `GET` | Public | Reads `marketplaceStore` (`SystemSetting` snapshot or in-memory/`/tmp` seed) |
| `/api/enquiries` | `src/app/api/enquiries/route.ts` | `POST` | Public (no auth, no rate limit, no CSRF) | Appends to `marketplaceStore.enquiries` with hardcoded fallback phone/provider/date |
| `/api/admin/overview` | `src/app/api/admin/overview/route.ts` | `GET` | **Server-side** `requireAdminApiAccess('VIEW', 'overview')` | Cookie HMAC session + `AdminRole` RBAC |
| `/api/admin/entities/[resource]` | `src/app/api/admin/entities/[resource]/route.ts` | `GET, POST, PATCH, DELETE` | **Server-side** `requireAdminApiAccess(...)` | Full CRUD + `auditLogs` over `marketplaceStore` (no CSRF check) |
| `/api/auth/login` | `src/app/api/auth/login/route.ts` | `POST` | Public (password check + lockout per identifier) | Sets `tj_session` (`httpOnly`, `sameSite: lax`) + best-effort sync to `localhost:4000` |
| `/api/auth/register` | `src/app/api/auth/register/route.ts` | `POST` | Public | Registers in `auth/serverStore.ts` + PG JSON snapshot |
| `/api/auth/logout` | `src/app/api/auth/logout/route.ts` | `POST` | None (clears cookie; no CSRF check) | Clears `tj_session` |
| `/api/auth/logout-all` | `src/app/api/auth/logout-all/route.ts` | `POST` | `getAuthenticatedSessionUser()` | Bumps `sessionVersion` |
| `/api/auth/me` | `src/app/api/auth/me/route.ts` | `GET, DELETE` | `getAuthenticatedSessionUser()` | Returns/deletes current user |
| `/api/auth/profile` | `src/app/api/auth/profile/route.ts` | `PATCH` | `getAuthenticatedSessionUser()` | Updates profile |
| `/api/auth/change-password` | `src/app/api/auth/change-password/route.ts` | `POST` | `getAuthenticatedSessionUser()` | Changes password |
| `/api/auth/account` | `src/app/api/auth/account/route.ts` | `DELETE` | `getAuthenticatedSessionUser()` | Deletes user account |
| `/api/auth/forgot-password` | `src/app/api/auth/forgot-password/route.ts` | `POST` | Public | Issues OTP challenge |
| `/api/auth/reset-password` | `src/app/api/auth/reset-password/route.ts` | `POST` | Public (uses OTP-issued resetToken) | Resets password |
| `/api/auth/otp/send` | `src/app/api/auth/otp/send/route.ts` | `POST` | Public; user enumeration on `purpose === 'login'` (`404 ACCOUNT_NOT_FOUND`); 30s cooldown per identifier only (no IP limit) | Returns `devOtpPreview` when `NODE_ENV !== 'production'` (`serverStore.ts:722`) |
| `/api/auth/otp/verify` | `src/app/api/auth/otp/verify/route.ts` | `POST` | Public | Verifies OTP & attaches `tj_session` |

### 2.4 Special Routes
- `src/app/robots.ts`: Disallows `/admin/`, `/api/`, `/dashboard/`, `/confirmation/`; does NOT disallow `/provider/`, `/login`, `/signup`, `/verify`, `/onboarding`, `/forgot-password`, `/reset-password`. Points sitemap to `https://tripjugaadu.com/sitemap.xml` (mismatches Vercel domain `tripjugaadu-one.vercel.app`).
- `src/app/sitemap.ts`: Hardcodes `baseUrl = 'https://tripjugaadu.com'` and 22 static URLs — including **non-existent / mismatched slugs** (`/destination/meghalaya`, `/adventure/rishikesh-white-water-rafting`, `/adventure/rishikesh-bungee-jump`, `/adventure/manali-paragliding`, `/adventure/zanskar-chadar-trek`, `/adventure/kasol-kheerganga-trek`, `/adventure/meghalaya-caving`) while actual catalog IDs in `src/lib/data.ts` are `rafting`, `bungee`, `paragliding`, `trekking`, `camping`, `scuba`, `zipline`.

---

## 3. Hardcoded / Duplicated Catalog Data & Grep Audit

Grep executed across `src/**/*.ts` and `src/**/*.tsx`:
- `"₹"` matched **272 lines** across pages, components, contexts, `data.ts`, `destinationProfiles.ts`, and `marketplaceStore.ts`.
- `"3,999"` matched **6 lines**; `"999"` matched **88 lines**; `"1,499"` matched **7 lines**; `"5,200"` matched **3 lines**; `"3,550"` matched **2 lines**; `"Oct 2026"` matched **14 lines**; `"unsplash"` matched **280 lines**.

### 3.1 Conflicting Prices for the Same Entities
- **Rishikesh Rafting**:
  - `₹3,999` (`src/lib/data.ts:142`, `src/lib/data.ts:390`, `src/lib/data.ts:408`, `src/lib/destinationProfiles.ts:557`, `src/app/provider/dashboard/page.tsx:100`, `src/app/provider/listings/page.tsx:42`)
  - `₹999` (`src/components/destination/AdventureWorld.tsx:25-26`)
  - `₹1,499` (`src/components/destination/InteractiveMap.tsx:23`, `src/components/destination/InteractiveMapSection.tsx:23`, `src/lib/destinationProfiles.ts:860`)
- **Rishikesh Bungee Jump**:
  - `₹5,200` (`src/lib/data.ts:162`, `src/lib/data.ts:399`, `src/lib/destinationProfiles.ts:573`)
  - `₹3,550` (`src/components/destination/AdventureWorld.tsx:40-41`)
  - `₹3,750` (`src/app/provider/dashboard/page.tsx:120`, `src/app/provider/listings/page.tsx:64`)
  - `₹3,700` (`src/components/destination/InteractiveMap.tsx:36`, `src/components/destination/InteractiveMapSection.tsx:36`, `src/lib/destinationProfiles.ts:873`)
- **Experiences** (each view invents its own price):
  - `src/app/experience/[id]/page.tsx:31` -> hardcoded `1999`
  - `src/app/booking/page.tsx:68` -> hardcoded `2499`
  - `src/app/search/page.tsx:103-104` -> hardcoded `'₹2,499'` / `2499`
  - `src/app/explore/page.tsx:242` -> hardcoded `1499 | 2200 | 4500 | 2800`
  - `src/components/destination/ExperienceExplorer.tsx:37-102` -> `₹799..₹2,200`
  - `src/components/destination/LocalExperiencesSection.tsx:38-80` -> `₹799, ₹999, ₹599, ₹1,499`
- **Hardcoded Fallback / Literal Prices in UI Components**:
  - `src/app/booking/page.tsx:8-13,29,84-95` (`computedSubtotal = 33896`, `fees = 799`, `VALID_PROMO_CODES`, prefilled `'Amit Sharma'` & `'JUGAADU1500'`)
  - `src/app/itinerary/page.tsx:65-66` (`'₹3,999'`, `'₹850'`)
  - `src/components/destination/DayPlanner.tsx:72` & `TripTimeline.tsx:106` (`3499` / `'₹3,499'`)
  - `src/components/destination/StayCollection.tsx:28,41,54,67` (`₹8,500`, `₹3,500`, `₹24,500`, `₹950`)
  - `src/components/destination/AdventureWorld.tsx:25-101` (`₹999`, `₹3,550`, `₹3,200`, `₹1,800`, `₹650`)
  - `src/components/destination/FoodSection.tsx:17-50` (`₹250..₹500`)
  - `src/components/StaysSlider.tsx:62-209` (`FROM ₹6,499`..`FROM ₹8,500` — duplicated separately from `src/lib/data.ts`)
  - `src/components/BeyondChecklistSection.tsx:33,89` (`1999`, `8999`)
  - `src/lib/tripCartTypes.ts:109-237` (hardcoded `BookableItem` prices separate from `data.ts`)
  - `src/app/stay/[id]/page.tsx:71,87,113,129,505` (fallback `4999`, room upgrade `(+₹1,500)`)
  - `src/context/AccountDataContext.tsx:110-386` (mock bookings/trips/wishlist/notifications with hardcoded amounts)

### 3.2 Hardcoded Past Dates (`Oct 2026` / Static Mock Dates)
> Today is **2 Dec 2026**; October and November 2026 dates are in the past.
- `src/app/adventure/[id]/page.tsx:64,293-296`: `<select>` offers only `12 Oct 2026`, `13 Oct 2026`, `14 Oct 2026`, `15 Oct 2026` (all past).
- `src/app/booking/page.tsx:22`: fallback date `'12–15 Oct 2026'`.
- `src/lib/data.ts:408-410`: `'13 Oct'`, `'12–15 Oct'`, `'14 Oct'`.
- `src/app/provider/dashboard/page.tsx:64,75,86,411`: `'12 Oct 2026'`, `'15 Oct 2026'`, `'18 Oct 2026'`, `'04 Oct 2026'`.
- `src/data/travelerReviews.ts:37,53,98,113`: `'Oct 2026'`, `'Sep 2026'`.
- `src/components/destination/ReviewsSection.tsx:19,29,39`: `'October 2026'`, `'November 2026'`, `'September 2026'`.
- `src/app/stay/[id]/page.tsx:42-43`: hardcoded `'2026-11-25'` to `'2026-11-28'` (past).

### 3.3 Unsplash Image URLs & Mass Reuse
`280` `images.unsplash.com` matches across `src/`, and `<img` tags appear `65` times vs only `1` `next/image` import (`src/app/checkout/page.tsx:5`). Top reused Unsplash IDs across unrelated entities:
1. `photo-1566073771259-6a8506099945` — **18 occurrences** (`Riverside Luxury Retreat`, `Spiti Valley Homestead`, `Savoy Palace`, `Glasshouse on Ganges`, `Camp Ganga Valley`, `Taj Viewpoint`, etc.)
2. `photo-1544644181-1484b3fdfc62` — **17 occurrences** (`Rishikesh`, `Lakshman Jhula`, `Triveni Ghat`, `Baga Beach`, `Nubra Valley`, `DayPlanner`, `TripBuilderCTA`)
3. `photo-1504851149312-7a075b496cc7` — **15 occurrences** (`Solang Camping`, `Meghalaya`, `Old Manali`, `Pangong Camp`, `Glamping Domes`)
4. `photo-1506744038136-46273834b3fb` — **14 occurrences** (`Vashishta Guha`, `Neer Garh Waterfall`, `Tirthan Valley`, `Coorg`, `Pangong Tso`)
5. `photo-1588083949404-c4f1ed1323b3` — **12 occurrences**
6. `photo-1555396273-367ea4eb4db5` — **11 occurrences**

### 3.4 Duplicate Components, Entities & Synthetic Counts
- Duplicate/overlapping destination components under `src/components/destination/`: `AdventureSection.tsx` vs `AdventureWorld.tsx`, `StaySection.tsx` vs `StayCollection.tsx`, `HiddenGems.tsx` vs `HiddenGemsSection.tsx`, `InteractiveMap.tsx` vs `InteractiveMapSection.tsx`, `MustVisitGallery.tsx` vs `MustVisitSection.tsx`, `DestinationNav.tsx` vs `DestinationNavbar.tsx`, `DayPlanner.tsx` vs `TripTimeline.tsx`, `ExperienceExplorer.tsx` vs `ExperienceSelector.tsx` vs `LocalExperiencesSection.tsx`.
- `"Camp Ganga Valley Stargazer Domes"` (`src/lib/destinationProfiles.ts:522,893`, `ExperienceExplorer.tsx:48`, `InteractiveMap.tsx:56`) vs `"Stargazer Alpine Glamping Domes"` (`StayCollection.tsx:38`) — two different names/prices (`₹2,200` vs `₹3,500`) sharing overlapping imagery (`photo-1504851149312-7a075b496cc7`).
- Synthetic catalog counts in `src/components/destination/DestinationSnapshot.tsx:22-23`: `adventuresCount = profile.adventures?.length ? profile.adventures.length * 4 + 6 : 18` (= **18** when length is 3) and `staysCount = profile.stays?.length ? profile.stays.length * 8 + 10 : 42` (= **34** when length is 3). Plus `DestinationSnapshot.tsx:123` hardcodes `"Turquoise Holy Ganges & Rapids"` for EVERY destination!
- Hardcoded durations/regions/names: `duration: 'Varies'` (`src/lib/data.ts:365`), `vibe: 'Coastal'` on `Mussoorie` (`src/app/explore/page.tsx:141`), `Spiti Valley` linking to `/destination/ladakh` (`src/app/explore/page.tsx:177`), `Meghalaya` linking to `/adventure/trekking` (`src/app/explore/page.tsx:191`), `Ladakh` region `'Jammu & Kashmir / Ladakh'` / `'Jammu & Kashmir'` (`src/app/explore/page.tsx:84`, `src/lib/data.ts:96`, `src/data/travelerReviews.ts:63`), `Goa` region `'Western India'` (`src/app/explore/page.tsx:126`, `src/lib/data.ts:106`, `src/data/travelerReviews.ts:78`), `himachal` listed as a peer card alongside `manali` and `kasol` (`src/lib/data.ts:53-112`), possible trademarked brands (`Zostel Riverfront Bohemian Hostel` in `StayCollection.tsx:64`, `StaySection.tsx:37`; `The Savoy Heritage Palace & Spa` in `data.ts:302`, `StaysSlider.tsx:204`, `destinationProfiles.ts:1779,1796`; `Ananda Sacred Wellness Estate` in `StayCollection.tsx:51`), `Goa Beach on the Ganges` (`HiddenGems.tsx:15`, `HiddenGemsSection.tsx:15`, `destinationProfiles.ts:684`), and `Vashishta Guha` appearing in both Must-Visit (`destinationProfiles.ts:650`) and Hidden Gems (`HiddenGemsSection.tsx:25`, `destinationProfiles.ts:694`) with `🔒` badges (`HiddenGems.tsx:98`, `HiddenGemsSection.tsx:112`) that have no real lock mechanism.

---

## 4. Data Models & Storage Currently in Use

1. **PostgreSQL + Prisma Schema (`apps/api/prisma/schema.prisma`, 659 lines, 35 models)**:
   - Exists with models (`User`, `Provider`, `Destination`, `Adventure`, `Stay`, `Package`, `Booking`, `BookingItem`, `Payment`, `Payout`, `Review`, `Coupon`, `SupportTicket`, `AuditLog`, `SystemSetting`, etc.).
   - However, `src/` **barely uses the relational tables for runtime reads**: `src/lib/db/marketplacePostgres.ts` serializes the entire marketplace state blob into a single `SystemSetting` JSON row (`key: 'marketplace_state_v2'`) and auth users into `key: 'auth_users_v2'`.
2. **In-Memory + `/tmp` JSON Fallback (`src/lib/admin/marketplaceStore.ts:61`)**:
   - Reads/writes `path.join(os.tmpdir(), 'tj-marketplace-state-v2.json')` (`createInitialState()` seeds hardcoded bookings, payouts, revenue, media, coupons, and staff). On serverless Vercel, `/tmp` state is ephemeral across cold starts.
3. **Hardcoded Static Modules**:
   - `src/lib/data.ts` (`DESTINATIONS`, `ADVENTURES`, `STAYS`, `EXPERIENCES`, `ITINERARY`, `BOOKING_ITEMS`)
   - `src/lib/destinationProfiles.ts` (2,100+ lines of city profiles, adventures, stays, food, timeline, map markers, reviews)
   - `src/data/travelerReviews.ts` (`TRAVELER_REVIEWS`)
   - `src/lib/tripCartTypes.ts` (`BOOKABLE_CATALOG` duplicated separately)
   - `src/app/explore/page.tsx` (`MUST_EXPLORE_PLACES` + `UNIFIED_CATALOG`)
   - `src/components/StaysSlider.tsx` (`STAYS_DATA`) & `src/components/BeyondChecklistSection.tsx`
4. **Client-Side `localStorage` State (39 occurrences across `src/`)**:
   - `TripCartContext`, `TripContext`, `AccountDataContext`, `LocaleContext`, `provider/dashboard` (`tj_provider_checkins`), `provider/listings` (`tj_provider_listings`), `TripCartContext.completeBooking()` (`tj_booking_orders` with client-generated IDs & fake `paymentStatus: 'paid'`).

---

## 5. Auth & Authorization Inspection

### 5.1 Mechanism (`src/lib/auth/serverStore.ts` & `src/lib/auth/cookies.ts`)
- Custom HMAC-SHA256 signed session cookie (`tj_session`), `scryptSync` password hashing, `httpOnly: true`, `sameSite: 'lax'`, `secure: NODE_ENV === 'production'`.
- **CRITICAL — Hardcoded Fallback Signing Secret**: `serverStore.ts:113-116` falls back to `'tj-local-dev-hmac-secret-rotate-in-prod-9f2c4a'` whenever `AUTH_SESSION_SECRET` and `JWT_SECRET` are unset.
- **CRITICAL — Hardcoded Seeded Accounts in Production Module**: `serverStore.ts:118-320` seeds `USER`, `PROVIDER`, `SUPER_ADMIN`, `OPERATIONS_ADMIN`, `FINANCE_ADMIN`, `CONTENT_ADMIN`, `SUPPORT_ADMIN` with weak passwords (`password123`, `providerpass123`, `adminpass123`, `opspass123`, `finpass123`, `contentpass123`).
- **CRITICAL — Hardcoded Credentials in Browser Client Bundles**:
  - `src/app/provider/dashboard/page.tsx:155`: sends `{ email: 'operator@himalayaexpeditions.com', password: 'providerpass123' }` automatically from client JS!
  - `src/app/provider/listings/page.tsx:139`: sends the same email & password in client JS!

### 5.2 Server-Side vs Client-Side Enforcement

| Surface | Server-Side Check? | Client-Side Check? | Assessment |
|---|---|---|---|
| **Middleware (`src/middleware.ts`)** | **NO (does not exist)** | — | No server-side route protection, role routing, or `X-Robots-Tag` headers. |
| **`/admin` & 21 subroutes** | **NO** (Next.js returns HTTP 200 HTML shell `"Verifying administrator session..."` to anyone) | Yes (`AdminShell.tsx:123-164` checks `user.role === 'ADMIN'`) | Client gate only for page routes; static/client chunk exposes admin UI code. |
| **`/api/admin/*`** (`overview`, `entities/[resource]`) | **YES** (`requireAdminApiAccess(perm, resource)` in `src/lib/admin/rbac.ts:14-56`) | N/A | API endpoints verify HMAC cookie + `ADMIN` + granular `AdminPermission`; however, **no CSRF origin validation** on `POST`/`PATCH`/`DELETE`. |
| **`/provider/dashboard`, `/provider/listings`** | **NO** | **NO** | Completely unprotected! Any anonymous visitor sees mock ₹2,48,500 revenue, guest names/phones, and auto-authenticates as `operator@himalayaexpeditions.com`. |
| **`/dashboard`, `/trips`, `/bookings`, `/profile`, `/settings`, `/wishlist`, `/notifications`** | **NO** | Yes (`DashboardShell.tsx:48-90`) | Client gate only; initial HTML renders unauthenticated. |
| **Security Headers (`next.config.ts:18-30`)** | Partial | N/A | Has `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection`; **missing `Content-Security-Policy` (CSP) and `Strict-Transport-Security` (HSTS)**. |
| **Rate Limiting & CSRF** | Password lockout per identifier only (`5` attempts / `15m` in memory); OTP `30s` cooldown | N/A | No IP rate limiting on `/api/auth/*`, `/api/enquiries`; no CSRF checks on mutating endpoints. |

---

## 6. Prioritised Findings vs. Issue List (Phases 1–10)

### Priority P0 — Security, Data Integrity & Broken Production Flows

| Phase | Issue from Checklist | Status | Verified Evidence |
|---|---|---|---|
| **P3** | Missing server-side RBAC / `middleware.ts`; `/admin` & `/dashboard` client-gated (`"Verifying administrator session..."`) | **CONFIRMED** | No `middleware.ts`; `AdminShell.tsx:123-164`, `DashboardShell.tsx:48-90`. Note `/api/admin/*` APIs *are* server-guarded via `rbac.ts`, though missing CSRF. |
| **P3** | Unprotected `/provider/*` + hardcoded operator credentials in client JS + fallback HMAC secret + weak seeded passwords | **CONFIRMED** | `provider/dashboard/page.tsx:155`, `provider/listings/page.tsx:139`, `serverStore.ts:113-280`. |
| **P3** | Public footer exposes `/admin`, `#ledger`, `#partners`, `#health`, `#metrics`, `ap-south-1`, `Global Mesh: Active` | **CONFIRMED** | `src/components/Footer.tsx:21,37-41`. |
| **P3** | Missing `noindex` / `X-Robots-Tag` on `/admin`, `/provider`, `/dashboard`, auth pages | **CONFIRMED** | `robots.ts` omits `/provider` & auth pages; no `robots` metadata or HTTP `X-Robots-Tag` headers. |
| **P3** | Missing CSP, HSTS, rate limiting on booking/enquiry/IP, CSRF checks, provider row-level ownership checks | **CONFIRMED** | `next.config.ts:18-28`, `api/enquiries/route.ts`, `api/auth/*`. |
| **P8** | Broken `/api/v1/*` rewrites to `localhost:4000` + client-only fake checkout confirmation (`localStorage` random ID) | **CONFIRMED** | `next.config.ts:44-46`, `booking/page.tsx:108,192,212,245,283`, `TripCartContext.tsx:498-539`, `confirmation/page.tsx:27`, `provider/register/page.tsx:101-118`. |

### Priority P1 — Catalog Single Source of Truth, Dates, Trust & Correctness

| Phase | Issue from Checklist | Status | Verified Evidence |
|---|---|---|---|
| **P1** | Rishikesh rafting shows `₹3,999`, `₹999`, `₹1,499`; bungee shows `₹5,200`, `₹3,550`, `₹3,750`, `₹3,700` | **CONFIRMED** | `data.ts:142,162`, `AdventureWorld.tsx:26,41`, `InteractiveMap.tsx:23,36`, `provider/listings/page.tsx:64`, `destinationProfiles.ts:557,573,860,873`. |
| **P1** | Duplicate items across components/pages (`Camp Ganga Valley Stargazer Domes` vs `Stargazer Alpine Glamping Domes`); Unsplash photos reused across unrelated items (up to 18×) | **CONFIRMED** | `destinationProfiles.ts:522,893`, `StayCollection.tsx:38`, `src/components/destination/*` duplicates, Unsplash group count output. |
| **P1** | Home carousels duplicate items in DOM without `aria-hidden="true"` / `tabIndex={-1}` | **CONFIRMED** | `src/components/editorial-rail/MovingCardRail.tsx:259,290-296`. |
| **P1** | Synthetic inflated counts (`18` adventures, `34` stays) instead of real catalog counts; hardcoded literal prices in components | **CONFIRMED** | `DestinationSnapshot.tsx:22-23` (`* 4 + 6`, `* 8 + 10`), 272 `₹` matches across `src/`. |
| **P2** | Hardcoded past dates (`12–15 Oct 2026`, `25–28 Nov 2026`), no `Availability` model, no `Asia/Kolkata` seasonal blackouts or sold-out handling | **CONFIRMED** | `adventure/[id]/page.tsx:64,293-296`, `booking/page.tsx:22`, `stay/[id]/page.tsx:42-43`. **NEEDS INFO**: real operator seasonal blackout dates & slot capacities for `TODO_DATA.md`. |
| **P4** | `"Real Trips. Real Stories."` contradicts `"{count} sample traveler stories"`, `"View Trip"` links to `/destination/[id]` not `/trip/[slug]` | **CONFIRMED** | `ReviewsSection.tsx:60-68`, `ReviewCard.tsx:23,123`. |
| **P4** | Real brand names (`Zostel`, `The Savoy`, `Ananda`), legal claims (`TripJugaadu Inc.`, `Zero-Trust Architecture`), contradictory cancellation policies (`24 hours` vs `48 hours`) | **CONFIRMED** | `StayCollection.tsx:51,64`, `data.ts:302`, `Footer.tsx:63`, `privacy/page.tsx:43`, `adventure/[id]/page.tsx:350` (`24h`) vs `cancellation/page.tsx:22` / `booking/page.tsx:532` (`48h`). **NEEDS INFO**: legal entity name, brand permissions, verified operator licences & photos for `TODO_DATA.md`. |
| **P4** | Missing operator profile block & per-item reviews on adventure/stay detail pages; `<img>` used 65× vs `next/image` 1× | **CONFIRMED** | `adventure/[id]/page.tsx`, `stay/[id]/page.tsx`, `<img` count `65`. |
| **P5** | Ladakh labeled `Jammu & Kashmir`; Goa labeled `Western India`; Himachal Pradesh as sibling of Manali/Kasol; `"Mussoorie"` tagged `Coastal`; `"Spiti Valley"` -> `/destination/ladakh`; `"Turquoise Holy Ganges & Rapids"` rendered on every destination; `"Goa Beach on the Ganges"`; Vashishta Guha in both Must-Visit & Hidden Gems with non-functional `🔒` | **CONFIRMED** | `explore/page.tsx:84,126,141,177,191`, `data.ts:54,96,106`, `DestinationSnapshot.tsx:123`, `HiddenGemsSection.tsx:15,25`, `HiddenGems.tsx:98`, `destinationProfiles.ts:650,684,694`. **NEEDS INFO**: verified distances, drive times & route last-verified dates. |

### Priority P2 — Navigation, UX, SEO, Checkout Workflow, i18n & Accessibility

| Phase | Issue from Checklist | Status | Verified Evidence |
|---|---|---|---|
| **P6** | `"Header link currently renders the raw text '/search'"` | **NOT FOUND** | `Navigation.tsx:146-148` renders `<Search size={16} />` icon with `aria-label="Search"` (mobile drawer lacks a search link altogether). |
| **P6** | Auth labels inconsistent (`Login`/`Sign Up` desktop vs `Login`/`Create Account` mobile); Home Search destinations/budget/traveler limit hardcoded (`4+`); invalid `searchTerm` defaults to `'Rishikesh'` | **CONFIRMED** | `Navigation.tsx:152-158,227-235`, `SearchPanel.tsx:38-94`, `search/page.tsx:17`. |
| **P6** | Activity page has duplicate CTA pair (`Book Activity` + `+ Add to Trip Builder`), no live price×travelers total, `"3D Expedition Orientation"` label, Experience `"Varies"` duration & inconsistent prices | **CONFIRMED** | `adventure/[id]/page.tsx:148,330-347`, `data.ts:365`. |
| **P7** | Every page shares static title/description (`generateMetadata` count = 0 outside `layout.tsx`), key pages (`explore`, `adventures`, `search`, `trip-builder`, `booking`, `admin`) `'use client'` with `"Loading..."` fallbacks, broken slugs in `sitemap.ts`, no JSON-LD, no `hreflang` | **CONFIRMED** | `layout.tsx:30`, `sitemap.ts:24-50`, `explore/page.tsx`, `destination/[id]/page.tsx`, `adventure/[id]/page.tsx`. |
| **P8** | Guest trips lack server-persisted session draft/merge at login; no trip-level date conflict checks (overlaps, travel time, seasonal closures, age/fitness) or drag-reorder; no payment provider selected for split settlements, no idempotency/webhooks or per-item state machine | **CONFIRMED** | `TripCartContext.tsx`, `trip-builder/page.tsx`, `checkout/page.tsx`. **NEEDS INFO**: user confirmation on **payment provider** (e.g., Razorpay Route vs Stripe Connect — repo currently references Razorpay/Stripe UI toggles and `/api/v1/payments/*` in `apps/api`), **database** (`apps/api/prisma/schema.prisma` already configures PostgreSQL via `@prisma/client`), and **auth** (custom HMAC cookie store currently exists in `src/lib/auth/*`). |
| **P9** | No PDF/QR voucher email, no T-24h/T-2h/weather-cancellation scheduled jobs, incomplete operator availability/KYC/accept-decline portal | **CONFIRMED** | Only static/UI shells & `localStorage` mocks in `provider/*` and `confirmation/page.tsx`. |
| **P10** | Currency switcher converts client-side with static rates (`lib/i18n.ts:17-23`) without `"approx."` label or daily cached feed; `hi`/`hi-en` dictionary covers only ~35 keys (`hero.*`/`nav.*`/`sec.*`), leaving most UI untranslated; carousels lack explicit pause control (`MovingCardRail.tsx`); 3 `target="_blank"` links lack `rel="noopener noreferrer"`; no analytics funnel events or post-action feedback widget | **CONFIRMED** | `lib/i18n.ts`, `MovingCardRail.tsx`, `checkout/page.tsx:265`, `AdminShell.tsx:352`, `StaysSlider.tsx:709`. |

---

## 7. Open Decisions Needed Before Leaving Phase 0 / Starting Later Phases

Per Ground Rule #6 & #1, please confirm when approving `AUDIT.md`:
1. **Database**: Repo already includes `prisma` + `apps/api/prisma/schema.prisma` (PostgreSQL). Confirm whether we should unify root `src/` directly onto PostgreSQL via Prisma (removing the `/tmp` JSON blob + `localhost:4000` rewrite split) or use validated JSON + Zod for catalog alongside Postgres for bookings/auth.
2. **Auth**: Keep/harden the existing server-side HMAC cookie + `scryptSync` session system (adding `middleware.ts`, removing hardcoded dev secrets/credentials) or switch to another auth library?
3. **Payment Provider (for Phase 8)**: Repo currently references Razorpay (`booking/page.tsx` + `apps/api`) and a `pay_later` / `stripe` toggle (`checkout/page.tsx`). Confirm **Razorpay Route** (test mode) or preferred gateway for split settlements.
4. **Placeholder Policy (`TODO_DATA.md`)**: As we enter Phase 1, any unverified prices, brand names (`Zostel`, `The Savoy`, `Ananda`), operator licences, seasonal blackout dates, and photos will be replaced with clearly labelled placeholders and tracked in `TODO_DATA.md`.

---
**⏸️ Phase 0 Complete — Awaiting your approval of `AUDIT.md` before modifying any code in Phase 1.**
