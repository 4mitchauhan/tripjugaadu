'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Backpack,
  Compass,
  Hotel,
  MountainSnow,
  Plus,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAccountData } from '@/context/AccountDataContext';
import { useTripCart } from '@/context/TripCartContext';
import {
  computeProfileStrength,
  computeTravelPassport,
} from '@/lib/auth/profileMetrics';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { TripCard } from '@/components/dashboard/TripCard';
import { BookingCard } from '@/components/dashboard/BookingCard';
import { NotificationItem } from '@/components/dashboard/NotificationItem';
import { EmptyState } from '@/components/dashboard/States';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    trips,
    bookings,
    wishlist,
    reviews,
    notifications,
    upcomingTrip,
    duplicateTrip,
    deleteTrip,
    cancelBooking,
    markNotificationRead,
  } = useAccountData();
  const { itemCount, grandTotal } = useTripCart();
  const passport = user
    ? computeTravelPassport(user, trips, bookings, wishlist, reviews)
    : null;
  const strength = user ? computeProfileStrength(user) : null;

  const quickActions = [
    {
      href: '/trip-builder',
      label: 'Plan a Trip',
      hint: itemCount > 0 ? `${itemCount} items queued` : 'Build manually',
      icon: Plus,
    },
    {
      href: '/explore',
      label: 'Explore Destinations',
      hint: 'Curated Indian routes',
      icon: Compass,
    },
    {
      href: '/adventures',
      label: 'Browse Adventures',
      hint: 'Rafting, bungee & treks',
      icon: MountainSnow,
    },
    {
      href: '/stays',
      label: 'Find Stays',
      hint: 'Retreats & heritage homes',
      icon: Hotel,
    },
  ];

  return (
    <DashboardShell>
      {/* Welcome Hero */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/50 p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            {!user?.isEmailVerified || !user?.isPhoneVerified ? (
              <Link
                href="/profile?tab=personal"
                className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-400/30 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors"
              >
                <span>Complete verification ({strength?.percentage ?? 0}% profile strength) →</span>
              </Link>
            ) : (
              <Link
                href="/profile"
                className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00AEEF]/12 border border-[#00AEEF]/30 text-[11px] font-semibold text-[#38BDF8] hover:bg-[#00AEEF]/20 transition-colors"
              >
                <Sparkles size={12} aria-hidden="true" />
                <span>
                  {passport
                    ? `${passport.tier} Level 0${passport.level} · Travel Command Center`
                    : 'Verified Traveller Hub'}
                </span>
              </Link>
            )}

            <h1
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-2xl sm:text-3xl font-bold text-white normal-case tracking-tight"
            >
              Welcome back, {user?.firstName || 'Traveller'}
            </h1>
            <p className="mt-1.5 text-sm text-[#CBD5E1]">
              Control your upcoming journeys, booking vouchers, wishlist, and travel preferences from one place.
            </p>
          </div>

          {/* Summary Stat Strip */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-[#010611]/70 border border-white/10 text-center">
              <span className="text-lg font-bold text-white tabular-nums block">
                {trips.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                Trips
              </span>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-[#010611]/70 border border-white/10 text-center">
              <span className="text-lg font-bold text-[#38BDF8] tabular-nums block">
                {bookings.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                Bookings
              </span>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-[#010611]/70 border border-white/10 text-center">
              <span className="text-lg font-bold text-white tabular-nums block">
                {wishlist.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                Saved
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const IconComp = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group p-3.5 rounded-2xl bg-[#010611]/60 hover:bg-[#071B3A]/90 border border-white/10 hover:border-[#00AEEF]/40 transition-all flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#00AEEF]/12 text-[#38BDF8] flex items-center justify-center shrink-0">
                  <IconComp size={16} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-white block truncate group-hover:text-[#38BDF8] transition-colors">
                    {action.label}
                  </span>
                  <span className="text-[11px] text-[#94A3B8] block truncate">
                    {action.hint}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live Trip Builder Cart Bridge */}
      {itemCount > 0 && (
        <section className="rounded-2xl border border-[#00AEEF]/35 bg-[#00AEEF]/8 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#00AEEF]/20 text-[#38BDF8] flex items-center justify-center shrink-0">
              <Backpack size={18} aria-hidden="true" />
            </div>
            <div>
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-sm font-bold text-white normal-case tracking-normal"
              >
                Active Trip Builder Draft ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </h2>
              <p className="text-xs text-[#CBD5E1]">
                Estimated total ₹{(grandTotal ?? 0).toLocaleString('en-IN')} ready to review and book.
              </p>
            </div>
          </div>
          <Link
            href="/trip-builder"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold shrink-0"
          >
            <span>Continue Planning</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </section>
      )}

      {/* Prominent Upcoming Trip Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-lg font-bold text-white normal-case tracking-normal"
          >
            Upcoming Trip
          </h2>
          <Link
            href="/trips"
            className="text-xs font-semibold text-[#38BDF8] hover:text-white inline-flex items-center gap-1"
          >
            <span>All trips</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>

        {upcomingTrip ? (
          <TripCard
            trip={upcomingTrip}
            featured
            onDuplicate={duplicateTrip}
            onDelete={deleteTrip}
          />
        ) : (
          <EmptyState
            title="Your next adventure starts here."
            description="Assemble stays, river rafting, treks, and local trails day by day using the manual Trip Builder."
            ctaLabel="Start Planning"
            ctaHref="/trip-builder"
          />
        )}
      </section>

      {/* Active Bookings & Notifications Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-lg font-bold text-white normal-case tracking-normal"
            >
              Recent Bookings &amp; Tickets
            </h2>
            <Link
              href="/bookings"
              className="text-xs font-semibold text-[#38BDF8] hover:text-white inline-flex items-center gap-1"
            >
              <span>Manage bookings</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          {bookings.length > 0 ? (
            <div className="space-y-3.5">
              {bookings.slice(0, 2).map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onCancel={cancelBooking}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Ticket size={22} />}
              title="No confirmed bookings yet"
              description="Confirmed stay reservations and adventure passes will appear here with downloadable digital tickets."
              ctaLabel="Browse Destinations"
              ctaHref="/explore"
            />
          )}
        </section>

        <section className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-lg font-bold text-white normal-case tracking-normal"
            >
              Recent Updates
            </h2>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-[#38BDF8] hover:text-white inline-flex items-center gap-1"
            >
              <span>Notification center</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3">
            {notifications.slice(0, 3).map((notif) => (
              <NotificationItem
                key={notif.id}
                notification={notif}
                onMarkRead={markNotificationRead}
              />
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
