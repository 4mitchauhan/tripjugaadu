'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Pencil,
  Trash2,
  AlertCircle,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import { TripCartItem } from '@/lib/tripCartTypes';
import { formatDisplayDate } from '@/lib/tripDateUtils';
import { TripDateRangePicker, TripSingleDatePicker } from '@/components/trip-cart/TripDatePickers';

interface TripItemCardProps {
  cartItem: TripCartItem;
  formatPrice: (amount: number) => string;
  onUpdateDates: (
    cartItemId: string,
    startDate?: string,
    endDate?: string,
    timeSlot?: string
  ) => void;
  onUpdateGuests: (cartItemId: string, guests: number) => void;
  onRemove: (cartItemId: string) => void;
}

export function TripItemCard({
  cartItem,
  formatPrice,
  onUpdateDates,
  onUpdateGuests,
  onRemove
}: TripItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  const { item, startDate, endDate, timeSlot, guests, nights = 1, calculatedPrice } = cartItem;
  const isStay = item.type === 'stay';
  const missingDates = isStay ? !startDate || !endDate : !startDate;

  const typeLabel =
    item.type === 'stay'
      ? 'Hotel / Stay'
      : item.type === 'transport'
      ? 'Transport'
      : item.type === 'experience' || item.type === 'other'
      ? 'Experience'
      : item.type === 'package'
      ? 'Package'
      : 'Adventure';

  const dateDisplay = isStay
    ? startDate && endDate
      ? `${formatDisplayDate(startDate)} → ${formatDisplayDate(endDate)} (${nights} ${nights === 1 ? 'night' : 'nights'})`
      : 'Check-in & check-out required'
    : startDate
    ? `${formatDisplayDate(startDate)}${timeSlot ? ` • ${timeSlot}` : ''}`
    : 'Activity date required';

  return (
    <article className="rounded-xl bg-[#010611]/70 border border-[var(--border-color)] hover:border-white/25 transition-colors p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Thumbnail */}
        <div className="w-full sm:w-28 h-40 sm:h-24 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-[#071B3A]/40">
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content & Hierarchy */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            {/* Primary & Secondary Info */}
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#38BDF8]">{typeLabel}</span>
                {item.duration && (
                  <>
                    <span className="text-[#94A3B8]">•</span>
                    <span className="text-[#CBD5E1] inline-flex items-center gap-1">
                      <Clock size={12} className="text-[#94A3B8]" />
                      {item.duration}
                    </span>
                  </>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-semibold text-[#F8FAFC] normal-case font-sans leading-snug">
                {item.title}
              </h3>

              {/* Key Metadata Row: Date + Guests */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm pt-0.5">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className={`inline-flex items-center gap-1.5 text-left transition-colors ${
                    missingDates
                      ? 'text-[#F59E0B] font-medium hover:underline'
                      : 'text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {missingDates ? <AlertCircle size={14} /> : <Calendar size={14} className="text-[#38BDF8]" />}
                  <span>{dateDisplay}</span>
                </button>

                <span className="inline-flex items-center gap-1.5 text-[#CBD5E1]">
                  <Users size={14} className="text-[#94A3B8]" />
                  <span>
                    {guests} {guests === 1 ? 'Guest' : 'Guests'}
                  </span>
                </span>
              </div>
            </div>

            {/* Price Emphasis & Quick Actions */}
            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
              <div className="sm:text-right">
                <div className="text-lg sm:text-xl font-bold text-[#F8FAFC] tabular-nums">
                  {formatPrice(calculatedPrice)}
                </div>
                <div className="text-xs text-[#94A3B8]">
                  {formatPrice(item.price)} {item.priceUnit}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing((prev) => !prev)}
                  aria-expanded={isEditing}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    isEditing
                      ? 'bg-[#00AEEF] text-[#010611] border-[#00AEEF]'
                      : 'bg-white/[0.05] hover:bg-white/10 text-[#CBD5E1] hover:text-white border-white/15'
                  }`}
                >
                  {isEditing ? <Check size={13} /> : <Pencil size={13} />}
                  <span>{isEditing ? 'Done' : 'Edit'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(cartItem.cartItemId)}
                  aria-label={`Remove ${item.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-transparent hover:bg-rose-500/10 text-[#94A3B8] hover:text-rose-300 border border-white/10 hover:border-rose-400/40 transition-colors"
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>

          {/* Progressive Inline Editor (Dates, Time Slot & Guest Count) */}
          {isEditing && (
            <div className="pt-3 mt-1 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-8">
                {isStay ? (
                  <TripDateRangePicker
                    startDate={startDate}
                    endDate={endDate}
                    nights={nights}
                    availableDates={item.availableDates}
                    onChange={(s, e) => onUpdateDates(cartItem.cartItemId, s, e)}
                  />
                ) : (
                  <TripSingleDatePicker
                    date={startDate}
                    timeSlot={timeSlot}
                    timeSlots={item.timeSlots}
                    availableDates={item.availableDates}
                    onDateChange={(d) => onUpdateDates(cartItem.cartItemId, d, undefined, timeSlot)}
                    onSlotChange={(slot) => onUpdateDates(cartItem.cartItemId, startDate, undefined, slot)}
                  />
                )}
              </div>

              <div className="md:col-span-4 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#071B3A]/60 border border-white/15 text-xs sm:text-sm min-h-[42px]">
                <span className="text-[#CBD5E1] font-medium">
                  {isStay ? 'Guests' : 'Participants'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateGuests(cartItem.cartItemId, guests - 1)}
                    disabled={guests <= 1}
                    aria-label="Decrease guests"
                    className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-30"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="font-semibold text-white min-w-[20px] text-center tabular-nums">
                    {guests}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateGuests(cartItem.cartItemId, guests + 1)}
                    disabled={guests >= (item.maxGuests || 20)}
                    aria-label="Increase guests"
                    className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-30"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
