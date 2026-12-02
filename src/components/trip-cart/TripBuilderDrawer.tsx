'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Users,
  Trash2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  List,
  CalendarDays,
  Share2,
  Copy,
  Check,
  Hotel,
  Compass,
  ArrowUpDown
} from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';
import { TripDateRangePicker, TripSingleDatePicker } from './TripDatePickers';
import { formatDisplayDate } from '@/lib/tripDateUtils';

export function TripBuilderDrawer() {
  const router = useRouter();
  const {
    items,
    itemCount,
    subtotal,
    serviceFee,
    discountAmount,
    appliedCoupon,
    gstAmount,
    grandTotal,
    pricing,
    cityGroups,
    hasAnyDateWarning,
    canCheckout,
    isDrawerOpen,
    closeDrawer,
    viewMode,
    setViewMode,
    removeFromTrip,
    updateDates,
    updateGuests,
    clearTrip,
    sortByEarliestDate,
    getShareableLink,
    toastMessage,
    clearToast
  } = useTripCart();

  // Defensive fallbacks protect against undefined values during HMR/Fast Refresh or partial hydrated state
  const safeSubtotal = subtotal ?? 0;
  const safeServiceFee = serviceFee ?? 0;
  const safeDiscountAmount = discountAmount ?? 0;
  const safeGstAmount = gstAmount ?? 0;
  const safeGrandTotal = grandTotal ?? 0;
  const effectiveGstPercent = pricing?.gstBreakdown?.effectiveRatePercent ?? 0;

  // Collapsed city headers tracking
  const [collapsedCities, setCollapsedCities] = useState<Record<string, boolean>>({});
  const [copiedLink, setCopiedLink] = useState(false);

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  // Lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen]);

  const toggleCityCollapse = (city: string) => {
    setCollapsedCities((prev) => ({
      ...prev,
      [city]: !prev[city]
    }));
  };

  const handleCopyShareLink = () => {
    const link = getShareableLink();
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleProceedToCheckout = () => {
    if (!canCheckout) return;
    closeDrawer();
    router.push('/checkout');
  };

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Trip Builder Cart">
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300 animate-fadeIn"
      />

      {/* Slide-in Drawer Container */}
      <div className="relative z-10 w-full sm:max-w-xl md:max-w-2xl h-full bg-[#040914] border-l border-white/10 flex flex-col shadow-2xl transition-transform duration-300 animate-slideLeft">

        {/* ── HEADER ── */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-[#07132B]/80 backdrop-blur-md flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400">
              <ShoppingBag size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-white font-display">
                  Trip Cart
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500 text-black text-[11px] font-black font-mono">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <p className="text-[11px] text-white/50">
                {itemCount > 0
                  ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'} · ${cityGroups.length} ${cityGroups.length === 1 ? 'destination' : 'destinations'}`
                  : 'Items organized automatically by destination'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle (List vs Timeline) */}
            {itemCount > 0 && (
              <div className="flex items-center p-0.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list'
                      ? 'bg-cyan-500 text-black shadow-sm'
                      : 'text-white/60 hover:text-white'
                  }`}
                  title="List view"
                  aria-label="List view"
                >
                  <List size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('timeline')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'timeline'
                      ? 'bg-cyan-500 text-black shadow-sm'
                      : 'text-white/60 hover:text-white'
                  }`}
                  title="Day-wise Timeline view"
                  aria-label="Timeline view"
                >
                  <CalendarDays size={14} />
                </button>
              </div>
            )}

            {/* Close Button */}
            <button
              type="button"
              onClick={closeDrawer}
              className="w-9 h-9 rounded-xl border border-white/10 hover:border-white/30 text-white/60 hover:text-white flex items-center justify-center transition-all"
              aria-label="Close trip cart"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── TOAST NOTIFICATION ── */}
        {toastMessage && (
          <div className="mx-4 mt-3 py-2 px-3.5 rounded-xl bg-cyan-500 text-black text-xs font-bold flex items-center justify-between shadow-lg animate-bounceShort">
            <span>{toastMessage}</span>
            <button onClick={clearToast} className="text-black/70 hover:text-black">
              <X size={14} />
            </button>
          </div>
        )}

        {/* ── BODY CONTENT ── */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">

          {/* EMPTY STATE */}
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                <Compass size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white uppercase tracking-tight font-display">
                  Your Trip Is Empty
                </h3>
                <p className="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
                  Start exploring destinations and add adventures, stays, and experiences to build your trip.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    router.push('/explore');
                  }}
                  className="py-2.5 px-5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Explore Destinations
                </button>
              </div>
            </div>
          ) : viewMode === 'timeline' ? (

            /* ── SECONDARY VIEW: DAY-WISE TIMELINE PER CITY ── */
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Day-Wise Timeline Itinerary</span>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="text-cyan-400 hover:underline text-[11px] font-semibold"
                >
                  Switch to List View
                </button>
              </div>

              {cityGroups.map((group) => (
                <div key={group.destinationId} className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-300">
                    <MapPin size={13} className="text-cyan-400" />
                    <span>{group.destinationName} Sequence</span>
                  </div>

                  <div className="relative pl-6 space-y-4 border-l border-cyan-500/30 ml-2">
                    {group.items.map((cartItem, idx) => (
                      <div key={cartItem.cartItemId} className="relative group">
                        {/* Timeline Bullet */}
                        <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-cyan-400 border-2 border-[#040914] shadow-sm" />

                        <div className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/30 transition-all space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono text-cyan-300 font-semibold">
                              {cartItem.startDate ? formatDisplayDate(cartItem.startDate) : 'Date pending'}
                              {cartItem.timeSlot ? ` · ${cartItem.timeSlot}` : ''}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/70 text-[10px] uppercase font-bold">
                              {cartItem.item.type}
                            </span>
                          </div>

                          <div className="text-xs font-bold text-white">
                            {cartItem.item.title}
                          </div>

                          <div className="text-[11px] text-white/60 flex items-center justify-between pt-1">
                            <span>{cartItem.guests} guests · {cartItem.item.duration || 'Flexible'}</span>
                            <span className="font-mono font-bold text-white">
                              ₹{(cartItem.calculatedPrice ?? 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

          ) : (

            /* ── DEFAULT VIEW: CITY-GROUPED CART LIST ── */
            <div className="space-y-5">
              {/* City Reorder Toolbar */}
              <div className="flex items-center justify-between text-xs text-white/50 pb-1">
                <span>Grouped by destination</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={sortByEarliestDate}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
                    title="Sort cities by earliest date"
                  >
                    <ArrowUpDown size={12} />
                    <span>Sort by Date</span>
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="flex items-center gap-1 text-[11px] text-white/60 hover:text-white"
                    title="Copy shareable link"
                  >
                    {copiedLink ? <Check size={12} className="text-emerald-400" /> : <Share2 size={12} />}
                    <span>{copiedLink ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>

              {/* CITY GROUPS */}
              {cityGroups.map((group) => {
                const isCollapsed = Boolean(collapsedCities[group.destinationId]);

                return (
                  <div
                    key={group.destinationId}
                    className="rounded-2xl bg-white/[0.03] border border-white/10 shadow-lg"
                  >
                    {/* ── DESTINATION GROUP HEADER ── */}
                    <div
                      onClick={() => toggleCityCollapse(group.destinationId)}
                      className={`p-3.5 sm:p-4 bg-gradient-to-r from-white/5 to-transparent flex items-center justify-between cursor-pointer hover:bg-white/[0.06] transition-all select-none ${
                        isCollapsed ? 'rounded-2xl' : 'rounded-t-2xl border-b border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin size={16} className="text-cyan-400 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">
                              {group.destinationName}
                            </h3>
                            <span className="text-[10px] text-white/40 font-mono">
                              ({group.items.length} {group.items.length === 1 ? 'item' : 'items'})
                            </span>
                          </div>
                          <span className="text-[11px] text-cyan-300 font-mono font-bold">
                            Subtotal — ₹{(group.subtotal ?? 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {group.hasDateWarnings && (
                          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            <AlertTriangle size={10} />
                            <span>Dates needed</span>
                          </span>
                        )}
                        {isCollapsed ? <ChevronDown size={16} className="text-white/60" /> : <ChevronUp size={16} className="text-white/60" />}
                      </div>
                    </div>

                    {/* CITY CONTENT */}
                    {!isCollapsed && (
                      <div className="p-3.5 sm:p-4 space-y-4">

                        {/* WARNINGS IN THIS CITY */}
                        {group.warnings.length > 0 && (
                          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 text-xs text-amber-300">
                            {group.warnings.map((w, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-400" />
                                <span className="leading-snug">{w}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* ITEM ROWS */}
                        <div className="space-y-3">
                          {group.items.map((cartItem) => {
                            const isStay = cartItem.item.type === 'stay';

                            return (
                              <div
                                key={cartItem.cartItemId}
                                className="p-3 rounded-xl bg-black/40 border border-white/10 hover:border-white/20 transition-all space-y-3"
                              >
                                {/* Top Item Row: Image, Title, Price, Remove */}
                                <div className="flex items-start gap-3">
                                  <img
                                    src={cartItem.item.image}
                                    alt={cartItem.item.title}
                                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0 border border-white/10"
                                  />

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-1">
                                      <div>
                                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-white/5 text-cyan-400 border border-white/10 inline-block mb-1">
                                          {cartItem.itemType || cartItem.item.type}
                                        </span>
                                        <h4 className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2">
                                          {cartItem.item.title}
                                        </h4>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => removeFromTrip(cartItem.cartItemId)}
                                        className="text-white/40 hover:text-rose-400 p-1 rounded-md transition-colors"
                                        title="Remove item"
                                        aria-label="Remove item"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>

                                    {/* Price and Unit */}
                                    <div className="flex items-baseline justify-between mt-1 text-xs">
                                      <span className="font-mono font-bold text-white">
                                        ₹{(cartItem.calculatedPrice ?? 0).toLocaleString('en-IN')}
                                      </span>
                                      <span className="text-[10px] text-white/50">
                                        ₹{(cartItem.item?.price ?? 0).toLocaleString('en-IN')} {cartItem.item?.priceUnit}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Date Picker Controls */}
                                <div className="pt-1">
                                  {isStay ? (
                                    <TripDateRangePicker
                                      startDate={cartItem.startDate}
                                      endDate={cartItem.endDate}
                                      nights={cartItem.nights}
                                      availableDates={cartItem.item.availableDates}
                                      onChange={(s, e) => updateDates(cartItem.cartItemId, s, e)}
                                    />
                                  ) : (
                                    <TripSingleDatePicker
                                      date={cartItem.startDate}
                                      timeSlot={cartItem.timeSlot}
                                      timeSlots={cartItem.item.timeSlots}
                                      availableDates={cartItem.item.availableDates}
                                      onDateChange={(d) => updateDates(cartItem.cartItemId, d, undefined, cartItem.timeSlot)}
                                      onSlotChange={(slot) => updateDates(cartItem.cartItemId, cartItem.startDate, undefined, slot)}
                                    />
                                  )}
                                </div>

                                {/* Guest Quantity Stepper */}
                                <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                                  <span className="text-[11px] text-white/60 flex items-center gap-1.5">
                                    <Users size={12} className="text-cyan-400" />
                                    <span>{isStay ? 'Guests' : 'Travelers'}</span>
                                  </span>

                                  <div className="flex items-center gap-2 bg-white/5 rounded-lg border border-white/10 px-2 py-1">
                                    <button
                                      type="button"
                                      onClick={() => updateGuests(cartItem.cartItemId, cartItem.guests - 1)}
                                      disabled={cartItem.guests <= 1}
                                      className="text-white/60 hover:text-white disabled:opacity-30 text-xs px-1"
                                    >
                                      -
                                    </button>
                                    <span className="font-mono font-bold text-white text-xs min-w-[14px] text-center">
                                      {cartItem.guests}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateGuests(cartItem.cartItemId, cartItem.guests + 1)}
                                      disabled={cartItem.guests >= (cartItem.item.maxGuests || 20)}
                                      className="text-white/60 hover:text-white disabled:opacity-30 text-xs px-1"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>

                              </div>
                            );
                          })}
                        </div>

                      </div>
                    )}
                  </div>
                );
              })}

            </div>
          )}

        </div>

        {/* ── STICKY FOOTER ── */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-white/10 bg-[#07132B] space-y-3 shrink-0">
            {/* Soft Warning when checkout is blocked */}
            {hasAnyDateWarning && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <AlertTriangle size={14} className="shrink-0 text-amber-400" />
                <span>Please select travel dates for all items before checkout.</span>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="space-y-1.5 text-xs text-white/70">
              <div className="flex justify-between">
                <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'} · {cityGroups.length} {cityGroups.length === 1 ? 'destination' : 'destinations'})</span>
                <span className="font-mono text-white">₹{safeSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Service Fee</span>
                <span className="font-mono text-white/70">₹{safeServiceFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Taxes (GST {effectiveGstPercent}%)</span>
                <span className="font-mono text-white/70">₹{safeGstAmount.toLocaleString('en-IN')}</span>
              </div>
              {safeDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="font-mono">-₹{safeDiscountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-white/10">
                <span className="uppercase font-display tracking-wider">Total Payable</span>
                <span className="font-mono text-cyan-300 text-base">₹{safeGrandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              type="button"
              disabled={!canCheckout}
              onClick={handleProceedToCheckout}
              className={`w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all ${
                canCheckout
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/25 active:scale-[0.98] cursor-pointer'
                  : 'bg-white/10 text-white/30 border border-white/5 cursor-not-allowed'
              }`}
            >
              <span>{canCheckout ? 'Book Entire Trip' : 'Choose Dates to Book'}</span>
              <ArrowRight size={16} />
            </button>

            {/* Clear Cart link */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={clearTrip}
                className="text-[11px] text-white/40 hover:text-rose-400 transition-colors"
              >
                Clear all trip items
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
