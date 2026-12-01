'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Tag,
  Check,
  X,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { TripCartItem } from '@/lib/tripCartTypes';
import { TripPricingSummary } from '@/lib/tripPricing';

interface PriceSummaryProps {
  items: TripCartItem[];
  pricing: TripPricingSummary;
  canCheckout: boolean;
  hasAnyDateWarning: boolean;
  formatPrice: (amount: number) => string;
  onApplyCoupon: (code: string) => { success: boolean; error?: string };
  onRemoveCoupon: () => void;
  onProceedToCheckout: () => void;
}

export function PriceSummary({
  items,
  pricing,
  canCheckout,
  hasAnyDateWarning,
  formatPrice,
  onApplyCoupon,
  onRemoveCoupon,
  onProceedToCheckout
}: PriceSummaryProps) {
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [taxDetailsOpen, setTaxDetailsOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = onApplyCoupon(couponInput.trim());
    if (!res.success) {
      setCouponError(res.error || 'Coupon could not be applied.');
    } else {
      setCouponError(null);
      setCouponInput('');
    }
  };

  const hotelItems = items.filter((i) => i.item.type === 'stay');
  const activityItems = items.filter((i) => i.item.type === 'activity');
  const otherItems = items.filter(
    (i) => i.item.type !== 'stay' && i.item.type !== 'activity'
  );

  return (
    <aside aria-label="Price summary" className="lg:sticky lg:top-24">
      <div className="rounded-2xl bg-[#071B3A]/75 border border-[var(--border-color)] p-6 shadow-md space-y-5">
        {/* Title & Expandable Itemized Breakdown Trigger */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-color)]">
          <h2 className="text-lg font-semibold text-[#F8FAFC] normal-case font-sans">
            Price Summary
          </h2>

          <button
            type="button"
            onClick={() => setBreakdownOpen((prev) => !prev)}
            aria-expanded={breakdownOpen}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:text-white transition-colors"
          >
            <span>Price Breakdown</span>
            {breakdownOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {/* Category Summary Rows (or Expanded Per-Item Breakdown) */}
        <div className="space-y-3 text-sm">
          {!breakdownOpen ? (
            <>
              {pricing.hotelsTotal > 0 && (
                <div className="flex items-center justify-between text-[#CBD5E1]">
                  <span>Hotels & Stays</span>
                  <span className="font-medium text-[#F8FAFC] tabular-nums">
                    {formatPrice(pricing.hotelsTotal)}
                  </span>
                </div>
              )}
              {pricing.activitiesTotal > 0 && (
                <div className="flex items-center justify-between text-[#CBD5E1]">
                  <span>Activities & Experiences</span>
                  <span className="font-medium text-[#F8FAFC] tabular-nums">
                    {formatPrice(pricing.activitiesTotal)}
                  </span>
                </div>
              )}
              {pricing.transportTotal > 0 && (
                <div className="flex items-center justify-between text-[#CBD5E1]">
                  <span>Transport & Other</span>
                  <span className="font-medium text-[#F8FAFC] tabular-nums">
                    {formatPrice(pricing.transportTotal)}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3 pb-1 text-xs">
              {hotelItems.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#94A3B8] uppercase tracking-wider text-[11px]">
                    Hotels
                  </div>
                  {hotelItems.map((it) => (
                    <div key={it.cartItemId} className="flex justify-between gap-2 text-[#CBD5E1]">
                      <span className="truncate">{it.item.title}</span>
                      <span className="font-medium text-[#F8FAFC] tabular-nums shrink-0">
                        {formatPrice(it.calculatedPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activityItems.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#94A3B8] uppercase tracking-wider text-[11px]">
                    Activities
                  </div>
                  {activityItems.map((it) => (
                    <div key={it.cartItemId} className="flex justify-between gap-2 text-[#CBD5E1]">
                      <span className="truncate">{it.item.title}</span>
                      <span className="font-medium text-[#F8FAFC] tabular-nums shrink-0">
                        {formatPrice(it.calculatedPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {otherItems.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#94A3B8] uppercase tracking-wider text-[11px]">
                    Other
                  </div>
                  {otherItems.map((it) => (
                    <div key={it.cartItemId} className="flex justify-between gap-2 text-[#CBD5E1]">
                      <span className="truncate">{it.item.title}</span>
                      <span className="font-medium text-[#F8FAFC] tabular-nums shrink-0">
                        {formatPrice(it.calculatedPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Subtotal */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[#CBD5E1]">
            <span>Subtotal</span>
            <span className="font-semibold text-[#F8FAFC] tabular-nums">
              {formatPrice(pricing.subtotal)}
            </span>
          </div>

          {/* Service Fee */}
          <div className="flex items-center justify-between text-[#CBD5E1]">
            <span>Service Fee</span>
            <span className="tabular-nums">{formatPrice(pricing.serviceFee)}</span>
          </div>

          {/* GST Row with Expandable Tax Rule Details */}
          <div>
            <div className="flex items-center justify-between text-[#CBD5E1]">
              <button
                type="button"
                onClick={() => setTaxDetailsOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-left hover:text-white transition-colors"
              >
                <span>
                  GST ({pricing.gstBreakdown.effectiveRatePercent}%)
                </span>
                {taxDetailsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
              <span className="tabular-nums">{formatPrice(pricing.gstAmount)}</span>
            </div>

            {taxDetailsOpen && (
              <div className="mt-2 p-2.5 rounded-lg bg-[#010611]/60 border border-white/10 text-xs text-[#94A3B8] space-y-1">
                {pricing.gstBreakdown.hotelsGst > 0 && (
                  <div className="flex justify-between">
                    <span>Hotels GST (12%–18% slab)</span>
                    <span className="text-[#CBD5E1] tabular-nums">
                      {formatPrice(pricing.gstBreakdown.hotelsGst)}
                    </span>
                  </div>
                )}
                {pricing.gstBreakdown.activitiesGst > 0 && (
                  <div className="flex justify-between">
                    <span>Activities GST (5%)</span>
                    <span className="text-[#CBD5E1] tabular-nums">
                      {formatPrice(pricing.gstBreakdown.activitiesGst)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Service Fee GST (18%)</span>
                  <span className="text-[#CBD5E1] tabular-nums">
                    {formatPrice(pricing.gstBreakdown.serviceFeeGst)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Discount Row */}
          {pricing.discountAmount > 0 && pricing.appliedCoupon && (
            <div className="flex items-center justify-between text-[#14B8A6]">
              <span className="inline-flex items-center gap-1.5">
                <Tag size={13} />
                <span>Discount ({pricing.appliedCoupon})</span>
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  aria-label="Remove coupon"
                  className="text-[#94A3B8] hover:text-rose-300 ml-1"
                >
                  <X size={13} />
                </button>
              </span>
              <span className="font-semibold tabular-nums">
                -{formatPrice(pricing.discountAmount)}
              </span>
            </div>
          )}
        </div>

        {/* Promo / Coupon Input */}
        {!pricing.appliedCoupon && (
          <form onSubmit={handleCouponSubmit} className="pt-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value);
                  if (couponError) setCouponError(null);
                }}
                placeholder="Promo code (e.g. JUGAAD10)"
                aria-label="Promo code"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#010611]/70 border border-white/15 text-xs sm:text-sm text-white placeholder-[#94A3B8] uppercase focus:border-[#00AEEF] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors shrink-0"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-xs text-rose-400">{couponError}</p>}
          </form>
        )}

        {/* Final Total Payable */}
        <div className="pt-4 border-t border-[var(--border-color)] flex items-baseline justify-between">
          <div>
            <span className="text-sm font-semibold text-[#F8FAFC] block">Total Payable</span>
            <span className="text-xs text-[#94A3B8]">Inclusive of all taxes & fees</span>
          </div>
          <span className="text-2xl font-bold text-[#F8FAFC] tabular-nums">
            {formatPrice(pricing.totalPayable)}
          </span>
        </div>

        {/* Warning when dates are incomplete */}
        {hasAnyDateWarning && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200 flex items-start gap-2">
            <AlertTriangle size={15} className="shrink-0 mt-0.5 text-[#F59E0B]" />
            <span>Choose travel dates for all selected items to continue.</span>
          </div>
        )}

        {/* Primary CTA */}
        <button
          type="button"
          disabled={!canCheckout}
          onClick={onProceedToCheckout}
          className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
            canCheckout
              ? 'bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] cursor-pointer shadow-sm'
              : 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
          }`}
        >
          <span>{canCheckout ? 'Continue to Booking' : 'Select Dates to Continue'}</span>
          <ArrowRight size={16} />
        </button>

        {/* Payment Clarity Trust Indicators */}
        <ul className="pt-2 border-t border-white/10 space-y-1.5 text-xs text-[#CBD5E1]">
          <li className="flex items-center gap-2">
            <Check size={13} className="text-[#14B8A6] shrink-0" />
            <span>Transparent pricing</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={13} className="text-[#14B8A6] shrink-0" />
            <span>Taxes shown separately</span>
          </li>
          <li className="flex items-center gap-2">
            <Check size={13} className="text-[#14B8A6] shrink-0" />
            <span>No hidden charges</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
