'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Backpack,
  Calendar,
  Compass,
  Heart,
  MapPin,
  MessageSquareText,
  Mountain,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { useTripCart } from '@/context/TripCartContext';
import {
  computePersonalizationHints,
  getDaysUntilTrip,
  TravelerPassportStats,
} from '@/lib/auth/profileMetrics';
import { PublicUser } from '@/lib/auth/types';
import { EmptyState } from '@/components/dashboard/States';

interface ProfileOverviewSectionProps {
  user: PublicUser;
  passport: TravelerPassportStats;
}

export function ProfileOverviewSection({
  user,
  passport,
}: ProfileOverviewSectionProps) {
  const {
    trips,
    bookings,
    wishlist,
    reviews,
    upcomingTrip,
  } = useAccountData();
  const { items: cartItems, itemCount, grandTotal, cityGroups } = useTripCart();

  const snapshotMetrics = [
    {
      label: 'Upcoming Trips',
      value: passport.upcomingTrips,
      href: '/trips',
      icon: Compass,
    },
    {
      label: 'Completed Trips',
      value: passport.completedTrips,
      href: '/trips',
      icon: MapPin,
    },
    {
      label: 'Saved Places',
      value: passport.destinationsExplored,
      href: '/trips',
      icon: Mountain,
    },
    {
      label: 'Wishlist',
      value: wishlist.length,
      href: '/wishlist',
      icon: Heart,
    },
    {
      label: 'Reviews',
      value: reviews.length,
      href: '/profile?tab=reviews',
      icon: MessageSquareText,
    },
    {
      label: 'Total Adventures',
      value: passport.activitiesCompleted,
      href: '/bookings',
      icon: Ticket,
    },
  ];

  const hints = computePersonalizationHints(user, trips, bookings, wishlist);
  const daysLeft = upcomingTrip ? getDaysUntilTrip(upcomingTrip.startDate) : null;

  // Bookings linked directly to the next adventure
  const linkedBookings = upcomingTrip
    ? bookings.filter(
        (b) =>
          b.tripId === upcomingTrip.id ||
          b.destinationId === upcomingTrip.destinationId
      )
    : [];

  // Group trip items by dayNumber for the vertical timeline
  const timelineDays = upcomingTrip
    ? Array.from(
        { length: Math.max(upcomingTrip.daysCount, 1) },
        (_, idx) => {
          const dayNum = idx + 1;
          const dayItems = upcomingTrip.items.filter(
            (item) => (item.dayNumber || 1) === dayNum
          );
          return {
            dayNumber: dayNum,
            items: dayItems,
          };
        }
      ).filter((d) => d.items.length > 0 || d.dayNumber <= 3)
    : [];

  return (
    <div className="space-y-6">
      {/* Your Travel Snapshot */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-semibold uppercase tracking-[0.1em] text-[#94A3B8]"
          >
            Your Travel Snapshot
          </h2>
          <Link
            href="/trips"
            className="text-xs font-medium text-[#38BDF8] hover:text-white transition-colors"
          >
            Manage all trips →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {snapshotMetrics.map((metric) => {
            const IconComp = metric.icon;
            return (
              <Link
                key={metric.label}
                href={metric.href}
                className="group rounded-xl border border-white/10 hover:border-[#00AEEF]/35 bg-[#071B3A]/40 p-4 transition-colors"
              >
                <div className="flex items-center justify-between text-[#94A3B8]">
                  <IconComp size={15} className="text-[#00AEEF]" aria-hidden="true" />
                  <span className="text-[11px] opacity-0 group-hover:opacity-100 text-[#38BDF8] transition-opacity">
                    →
                  </span>
                </div>
                <p className="mt-3 text-xl font-bold text-white tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-xs text-[#94A3B8] truncate">{metric.label}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Subtle Personalization Callouts (only when backed by real user data) */}
      {hints.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {hints.map((hint) => (
            <Link
              key={hint.id}
              href={hint.href}
              className="rounded-xl border border-white/10 hover:border-[#00AEEF]/35 bg-[#041024]/80 px-4 py-3.5 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Sparkles
                  size={15}
                  className="text-[#38BDF8] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{hint.title}</p>
                  <p className="text-xs text-[#94A3B8] truncate">{hint.description}</p>
                </div>
              </div>
              <ArrowRight size={14} className="text-[#94A3B8] shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </section>
      )}

      {/* Next Adventure + Vertical Trip Timeline */}
      {upcomingTrip ? (
        <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Featured Upcoming Trip */}
            <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5 border-b lg:border-b-0 lg:border-r border-white/10">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8]">
                    Your next adventure
                  </span>
                  {daysLeft !== null && daysLeft >= 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-[#00AEEF]/14 border border-[#00AEEF]/35 text-[11px] font-semibold text-[#38BDF8]">
                      {daysLeft === 0
                        ? 'Starts today'
                        : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} to go`}
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <img
                    src={upcomingTrip.coverImage}
                    alt={upcomingTrip.title}
                    className="w-full sm:w-36 h-36 sm:h-28 rounded-xl object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 space-y-1.5">
                    <h3
                      style={{ fontFamily: 'var(--font-body)' }}
                      className="text-xl font-bold text-white normal-case tracking-normal"
                    >
                      {upcomingTrip.title}
                    </h3>
                    <p className="text-xs text-[#CBD5E1] flex items-center gap-1.5">
                      <MapPin size={13} className="text-[#00AEEF]" aria-hidden="true" />
                      <span>{upcomingTrip.destination}</span>
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#94A3B8] pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={12} className="text-[#00AEEF]" aria-hidden="true" />
                        <span>
                          {upcomingTrip.startDate} → {upcomingTrip.endDate}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={12} className="text-[#00AEEF]" aria-hidden="true" />
                        <span>
                          {upcomingTrip.travelers}{' '}
                          {upcomingTrip.travelers === 1 ? 'traveller' : 'travellers'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Connected Bookings Inside This Trip */}
                <div className="rounded-xl bg-[#010611]/55 border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#CBD5E1]">
                      Purchased bookings inside this trip ({linkedBookings.length})
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      Est. ₹{upcomingTrip.estimatedCost.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {linkedBookings.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {linkedBookings.map((b) => (
                        <Link
                          key={b.id}
                          href={`/bookings/${b.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] text-[#CBD5E1] transition-colors"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6]" />
                          <span className="truncate max-w-[190px]">{b.title}</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#94A3B8]">
                      No confirmed services linked yet — continue in Trip Builder to reserve stays and activities.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/trips/${upcomingTrip.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
                >
                  <span>View Trip</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link
                  href="/bookings"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white transition-colors"
                >
                  <span>Manage Booking</span>
                </Link>
              </div>
            </div>

            {/* Right: Vertical Day-by-Day Trip Timeline */}
            <div className="lg:col-span-5 p-5 sm:p-6 bg-[#041024]/60">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
                  Trip Timeline
                </h4>
                <span className="text-[11px] text-[#64748B]">
                  {upcomingTrip.daysCount} days
                </span>
              </div>

              <ol className="relative border-l border-white/12 ml-2 space-y-5">
                {timelineDays.map((day) => (
                  <li key={day.dayNumber} className="pl-5 relative">
                    <span className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-[#00AEEF] ring-4 ring-[#041024]" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8] block">
                      DAY {String(day.dayNumber).padStart(2, '0')}
                    </span>
                    {day.items.length > 0 ? (
                      <ul className="mt-1.5 space-y-1.5">
                        {day.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2 text-xs text-[#CBD5E1]"
                          >
                            <span className="truncate">{item.title}</span>
                            <span className="text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                              ₹{item.price.toLocaleString('en-IN')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-xs text-[#64748B]">
                        {day.dayNumber === 1
                          ? 'Arrival & check-in'
                          : day.dayNumber === upcomingTrip.daysCount
                            ? 'Local exploration & departure'
                            : 'Open day — add activities in Trip Builder'}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : (
        <EmptyState
          icon={<Compass size={20} />}
          title="Your next adventure is waiting."
          description="Explore destinations across India and start building your custom multi-day itinerary."
          ctaLabel="Explore Trips"
          ctaHref="/explore"
        />
      )}

      {/* Live Trip Builder Integration */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00AEEF]/12 border border-[#00AEEF]/25 text-[#38BDF8] flex items-center justify-center shrink-0">
              <Backpack size={17} aria-hidden="true" />
            </div>
            <div>
              <h3
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Trip Builder Workspace
              </h3>
              <p className="text-xs text-[#94A3B8]">
                {itemCount > 0
                  ? `${itemCount} selected ${itemCount === 1 ? 'service' : 'services'} across ${cityGroups.length} ${cityGroups.length === 1 ? 'destination' : 'destinations'}`
                  : 'Items you add from stays, adventures, or your wishlist appear here automatically.'}
              </p>
            </div>
          </div>

          {itemCount > 0 && (
            <div className="sm:text-right">
              <span className="text-[11px] text-[#94A3B8] block">Estimated Trip Cost</span>
              <span className="text-lg font-bold text-white tabular-nums">
                ₹{(grandTotal ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>

        {itemCount > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cityGroups.map((group) => (
                <div
                  key={group.city}
                  className="rounded-xl bg-[#010611]/55 border border-white/10 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-white">
                    <span>{group.city}</span>
                    <span className="text-[#38BDF8] tabular-nums">
                      ₹{group.subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {group.items.slice(0, 4).map((entry) => (
                      <li
                        key={entry.cartItemId}
                        className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]"
                      >
                        <span className="truncate">{entry.item.title}</span>
                        <span className="tabular-nums shrink-0">
                          ₹{entry.calculatedPrice.toLocaleString('en-IN')}
                        </span>
                      </li>
                    ))}
                    {cartItems.length > 4 && group.items.length > 4 && (
                      <li className="text-[11px] text-[#64748B]">
                        +{group.items.length - 4} more items
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <Link
                href="/trip-builder"
                className="px-4 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white transition-colors"
              >
                Continue Planning
              </Link>
              <Link
                href="/checkout"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
              >
                <span>Review &amp; Book</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#94A3B8]">
              Ready to assemble a stay, rafting batch, or airport transfer?
            </p>
            <Link
              href="/trip-builder"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
            >
              <span>Open Trip Builder</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
