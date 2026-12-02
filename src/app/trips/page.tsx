'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Map, Plus, X } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { useTripCart } from '@/context/TripCartContext';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { TripCard } from '@/components/dashboard/TripCard';
import { EmptyState } from '@/components/dashboard/States';

export default function TripsPage() {
  const { trips, duplicateTrip, deleteTrip, createManualTrip } = useAccountData();
  const { itemCount, grandTotal } = useTripCart();

  const [filterStatus, setFilterStatus] = useState<
    'All' | 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' | 'Planned' | 'Draft'
  >('All');
  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('Rishikesh, Uttarakhand');
  const [startDate, setStartDate] = useState('2026-12-20');
  const [endDate, setEndDate] = useState('2026-12-23');
  const [travelers, setTravelers] = useState(2);

  const visibleTrips =
    filterStatus === 'All'
      ? trips
      : trips.filter((t) => t.status === filterStatus);

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    createManualTrip({ title, destination, startDate, endDate, travelers });
    setTitle('');
    setShowNewForm(false);
  };

  return (
    <DashboardShell
      title="My Trips & Itineraries"
      subtitle="Manual itineraries linked cleanly with your Trip Builder workspace."
    >
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled', 'Planned', 'Draft'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                filterStatus === tab
                  ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                  : 'bg-[#071B3A]/45 border-white/12 text-[#94A3B8] hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 hover:border-[#00AEEF]/50 text-xs font-semibold text-white transition-colors"
          >
            {showNewForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showNewForm ? 'Close' : 'New Draft Trip'}</span>
          </button>

          <Link
            href="/trip-builder"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
          >
            <span>Open Trip Builder</span>
            {itemCount > 0 && <span>({itemCount})</span>}
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Manual Trip Draft Creation Panel */}
      {showNewForm && (
        <form
          onSubmit={handleCreateTrip}
          className="rounded-2xl border border-[#00AEEF]/35 bg-[#071B3A]/60 p-5 sm:p-6 space-y-4"
        >
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal"
          >
            Create a New Manual Trip Plan
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#94A3B8] mb-1">Trip Name</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Winter Garhwal Trail"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#94A3B8] mb-1">Primary Destination</label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Travellers</label>
              <input
                type="number"
                min={1}
                max={20}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value) || 2)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] font-bold text-sm"
              >
                Save Draft Trip
              </button>
            </div>
          </div>
        </form>
      )}

      {itemCount > 0 && (
        <div className="rounded-2xl border border-white/12 bg-[#071B3A]/45 p-4 flex items-center justify-between gap-4 text-xs">
          <span className="text-[#CBD5E1]">
            Current Trip Builder cart holds <strong className="text-white">{itemCount}</strong> item(s) totalling{' '}
            <strong className="text-[#38BDF8]">₹{(grandTotal ?? 0).toLocaleString('en-IN')}</strong>.
          </span>
          <Link href="/trip-builder" className="text-[#38BDF8] font-semibold hover:underline shrink-0">
            Edit in Trip Builder →
          </Link>
        </div>
      )}

      {visibleTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleTrips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onDuplicate={duplicateTrip}
              onDelete={deleteTrip}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Map size={22} />}
          title="No trips in this status"
          description="Create a manual itinerary or pick stays and adventures across TripJugaadu to build your journey."
          ctaLabel="Start Planning"
          ctaHref="/trip-builder"
        />
      )}
    </DashboardShell>
  );
}
