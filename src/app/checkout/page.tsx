'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Building2,
  Share2,
  Mail,
  Printer,
  Sparkles,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';
import { CheckoutCustomer, TripBookingResult } from '@/lib/tripCartTypes';
import { calculateTripPricing } from '@/lib/tripPricing';

export default function CheckoutPage() {
  const {
    items,
    itemCount,
    subtotal,
    serviceFee,
    discountAmount,
    appliedCoupon,
    gstAmount,
    grandTotal,
    cityGroups,
    hasAnyDateWarning,
    completeBooking,
    latestBooking
  } = useTripCart();

  // Compute live pricing fallback if any field is temporarily undefined during HMR/Fast Refresh
  const fallbackPricing =
    subtotal === undefined ||
    serviceFee === undefined ||
    gstAmount === undefined ||
    grandTotal === undefined
      ? calculateTripPricing(items ?? [], cityGroups ?? [], appliedCoupon ?? null)
      : null;

  const safeSubtotal = subtotal ?? fallbackPricing?.subtotal ?? 0;
  const safeServiceFee = serviceFee ?? fallbackPricing?.serviceFee ?? 0;
  const safeDiscountAmount = discountAmount ?? fallbackPricing?.discountAmount ?? 0;
  const safeGstAmount = gstAmount ?? fallbackPricing?.gstAmount ?? 0;
  const safeGrandTotal = grandTotal ?? fallbackPricing?.totalPayable ?? 0;

  // Form state
  const [formData, setFormData] = useState<CheckoutCustomer>({
    fullName: '',
    email: '',
    phone: '',
    notes: ''
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'stripe' | 'pay_later'>('razorpay');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<TripBookingResult | null>(latestBooking);
  const [formErrors, setFormErrors] = useState<{ fullName?: string; email?: string; phone?: string }>({});
  const [emailSent, setEmailSent] = useState(false);

  // Validate form fields
  const validate = () => {
    const errors: { fullName?: string; email?: string; phone?: string } = {};
    if (!formData.fullName.trim()) errors.fullName = 'Please enter your full name';
    if (!formData.email.trim() || !formData.email.includes('@')) errors.email = 'Please provide a valid email';
    if (!formData.phone.trim() || formData.phone.length < 8) errors.phone = 'Please provide a valid phone number';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (hasAnyDateWarning) {
      alert('Please select valid dates for all stays and activities before confirming.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await completeBooking(formData, paymentMethod);
      setSubmittedBooking(result);
    } catch (err) {
      console.error('Booking failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp confirmation text generator
  const buildWhatsAppMessage = (booking: TripBookingResult) => {
    let msg = `*TripJugaadu Booking Confirmation*\n`;
    msg += `Booking ID: ${booking.bookingId}\n`;
    msg += `Lead Guest: ${booking.customer.fullName}\n`;
    msg += `Total Amount: ₹${(booking.grandTotal ?? 0).toLocaleString('en-IN')}\n\n`;
    msg += `*Itinerary Summary:*\n`;

    booking.cityGroups.forEach((group) => {
      msg += `\n📍 *${group.city}* (${group.items.length} items):\n`;
      group.items.forEach((item) => {
        if (item.item.type === 'stay') {
          msg += `  • Stay: ${item.item.title} (${item.startDate || 'Dates TBD'} to ${item.endDate || 'TBD'}, ${item.nights || 1} nights)\n`;
        } else {
          msg += `  • ${item.item.type.toUpperCase()}: ${item.item.title} (${item.startDate || 'Date TBD'}${item.timeSlot ? ' at ' + item.timeSlot : ''})\n`;
        }
      });
    });

    msg += `\nPlease confirm our reservation schedule. Thank you!`;
    return encodeURIComponent(msg);
  };

  // ─────────────────────────────────────────────────────────────
  // SUCCESS SCREEN: When order is placed
  // ─────────────────────────────────────────────────────────────
  if (submittedBooking) {
    const whatsappUrl = `https://wa.me/919876543210?text=${buildWhatsAppMessage(submittedBooking)}`;

    return (
      <div className="min-h-screen bg-[#010611] text-[#F4F7FA] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Success Card */}
          <div className="bg-[#07132B]/80 border border-emerald-500/40 rounded-3xl p-6 sm:p-10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
                    Reservation Confirmed
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-['Bebas_Neue'] mt-0.5">
                    Your Trip is Booked!
                  </h1>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] text-white/50 uppercase tracking-wider block">Booking Reference</span>
                <span className="font-mono text-cyan-400 font-bold text-lg">{submittedBooking.bookingId}</span>
              </div>
            </div>

            {/* Guest Info */}
            <div className="py-6 border-b border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Lead Traveller</span>
                <span className="text-white font-semibold text-sm">{submittedBooking.customer.fullName}</span>
              </div>
              <div>
                <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Contact Info</span>
                <span className="text-white font-medium block">{submittedBooking.customer.email}</span>
                <span className="text-white/70">{submittedBooking.customer.phone}</span>
              </div>
              <div>
                <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Payment Status</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <ShieldCheck size={13} />
                  {submittedBooking.paymentStatus === 'paid' ? 'Paid Online' : 'Pay on Arrival / Verified'}
                </span>
              </div>
            </div>

            {/* City-by-City Itinerary Breakdown */}
            <div className="py-6 space-y-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-white/60">
                City-wise Booked Itinerary
              </h2>

              {submittedBooking.cityGroups.map((group) => (
                <div key={group.city} className="bg-black/40 border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-cyan-400" />
                      <span className="font-bold text-white text-base tracking-wide">{group.city}</span>
                    </div>
                    <span className="text-xs font-mono text-cyan-300">
                      Subtotal: ₹{(group.subtotal ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {group.items.map((item) => (
                      <div key={item.cartItemId} className="flex items-center justify-between text-xs py-1.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              item.item.type === 'stay'
                                ? 'bg-indigo-500/20 text-indigo-300'
                                : 'bg-cyan-500/20 text-cyan-300'
                            }`}
                          >
                            {item.item.type}
                          </span>
                          <div>
                            <span className="text-white font-medium block">{item.item.title}</span>
                            <span className="text-white/50 text-[11px]">
                              {item.item.type === 'stay'
                                ? `${item.startDate} → ${item.endDate} (${item.nights || 1} nights, ${item.guests} guests)`
                                : `${item.startDate} ${item.timeSlot ? '· ' + item.timeSlot : ''} · ${item.guests} people`}
                            </span>
                          </div>
                        </div>

                        <span className="font-mono text-white/80">
                          ₹{(item.calculatedPrice ?? 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Total */}
            <div className="bg-cyan-500/5 border border-cyan-400/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-white/70 space-y-1">
                <div>Subtotal: ₹{(submittedBooking.subtotal ?? 0).toLocaleString('en-IN')}</div>
                {submittedBooking.serviceFee ? (
                  <div>Service Fee: ₹{(submittedBooking.serviceFee ?? 0).toLocaleString('en-IN')}</div>
                ) : null}
                <div>Taxes (GST): ₹{(submittedBooking.gstAmount ?? 0).toLocaleString('en-IN')}</div>
                {submittedBooking.discountAmount ? (
                  <div className="text-emerald-400">
                    Discount ({submittedBooking.appliedCoupon || 'PROMO'}): -₹{(submittedBooking.discountAmount ?? 0).toLocaleString('en-IN')}
                  </div>
                ) : null}
              </div>
              <div className="text-right">
                <span className="text-xs text-cyan-400 uppercase tracking-wider block font-bold">Total Paid / Booked</span>
                <span className="text-2xl font-black font-mono text-white">
                  ₹{(submittedBooking.grandTotal ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Notification Actions */}
            <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
              >
                <Share2 size={16} />
                Send Itinerary on WhatsApp
              </a>

              <button
                type="button"
                onClick={() => setEmailSent(true)}
                disabled={emailSent}
                className="py-3 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-white/15 transition-all"
              >
                <Mail size={16} />
                {emailSent ? 'Confirmation Sent ✓' : 'Email Confirmation'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-xs flex items-center justify-center gap-2 border border-white/10 transition-all"
              >
                <Printer size={16} />
                Print
              </button>
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <ArrowLeft size={14} /> Back to Homepage
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // EMPTY STATE: If no items in cart
  // ─────────────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#010611] text-[#F4F7FA] pt-32 pb-20 px-4">
        <div className="max-w-md mx-auto text-center bg-[#07132B]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center mx-auto mb-5 text-cyan-400">
            <Sparkles size={28} />
          </div>
          <h1 className="text-3xl font-['Bebas_Neue'] tracking-wide text-white mb-2">
            Your Trip is Empty
          </h1>
          <p className="text-white/60 text-sm mb-6 leading-relaxed">
            You haven't added any stays or activities to your trip builder yet. Browse our handpicked lodges, treks, and experiences across India!
          </p>
          <div className="space-y-3">
            <Link
              href="/#stay"
              className="block w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition-all"
            >
              Explore Stays & Lodges
            </Link>
            <Link
              href="/#adventures"
              className="block w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs uppercase tracking-wider border border-white/10 transition-all"
            >
              Browse Adventures & Activities
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // CHECKOUT PAGE: Form + Summary
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#010611] text-[#F4F7FA] pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Continue Exploring
          </Link>

          <Link
            href="/trip-builder"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-4"
          >
            Edit items in Trip Builder
          </Link>
        </div>

        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold block mb-1">
            Trip Builder Checkout
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-['Bebas_Neue']">
            Review & Confirm Your Expedition
          </h1>
          <p className="text-white/60 text-sm mt-1">
            One single seamless reservation for all your stays, adventures, and experiences grouped by city.
          </p>
        </div>

        {/* Date Warning Banner */}
        {hasAnyDateWarning && (
          <div className="mb-8 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3 text-amber-200 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-sm text-amber-300">Dates Need Attention</span>
                Some items do not have dates selected or clash with other planned activities. Please configure dates before proceeding to checkout.
              </div>
            </div>
            <Link
              href="/trip-builder"
              className="px-3 py-1.5 rounded-lg bg-amber-400 text-black font-bold uppercase tracking-wider text-[11px] shrink-0"
            >
              Fix Dates
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Traveller details + Payment method */}
          <div className="lg:col-span-7 space-y-6">
            {/* Traveller Form */}
            <form onSubmit={handleSubmit} className="bg-[#07132B]/70 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl space-y-6 shadow-xl">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-400/20">
                  <Users size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white tracking-wide">1. Primary Traveller Details</h2>
                  <p className="text-xs text-white/50">Your confirmation vouchers will be dispatched here.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                    Full Name <span className="text-cyan-400">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. Aditi Sharma"
                    className={`w-full px-4 py-3 rounded-xl bg-black/50 border text-white text-sm focus:outline-none transition-colors ${
                      formErrors.fullName ? 'border-rose-500 focus:border-rose-400' : 'border-white/15 focus:border-cyan-400'
                    }`}
                  />
                  {formErrors.fullName && <p className="text-rose-400 text-[11px] mt-1">{formErrors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                      Email Address <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="aditi@example.com"
                      className={`w-full px-4 py-3 rounded-xl bg-black/50 border text-white text-sm focus:outline-none transition-colors ${
                        formErrors.email ? 'border-rose-500 focus:border-rose-400' : 'border-white/15 focus:border-cyan-400'
                      }`}
                    />
                    {formErrors.email && <p className="text-rose-400 text-[11px] mt-1">{formErrors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                      Phone Number (WhatsApp) <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+91 98765 43210"
                      className={`w-full px-4 py-3 rounded-xl bg-black/50 border text-white text-sm focus:outline-none transition-colors ${
                        formErrors.phone ? 'border-rose-500 focus:border-rose-400' : 'border-white/15 focus:border-cyan-400'
                      }`}
                    />
                    {formErrors.phone && <p className="text-rose-400 text-[11px] mt-1">{formErrors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                    Special Requests or Flight Timings (Optional)
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={2}
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Late check-in, dietary restrictions, airport pickup preference..."
                    className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-xs focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-400/20">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-wide">2. Select Payment Option</h2>
                    <p className="text-xs text-white/50">Instant checkout or pay directly upon arrival.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Razorpay */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      paymentMethod === 'razorpay'
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400'
                        : 'bg-black/40 border-white/10 text-white/70 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs uppercase tracking-wider text-cyan-300">Razorpay</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                    </div>
                    <p className="text-[11px] text-white/60">UPI, Indian Debit/Credit Cards, NetBanking</p>
                  </button>

                  {/* Stripe */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      paymentMethod === 'stripe'
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400'
                        : 'bg-black/40 border-white/10 text-white/70 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs uppercase tracking-wider text-cyan-300">Stripe</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                    </div>
                    <p className="text-[11px] text-white/60">International Cards, Apple Pay, Google Pay</p>
                  </button>

                  {/* Pay later / Enquiry */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pay_later')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      paymentMethod === 'pay_later'
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400'
                        : 'bg-black/40 border-white/10 text-white/70 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs uppercase tracking-wider text-emerald-400">Pay Later</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <p className="text-[11px] text-white/60">Enquiry & reservation hold, pay at property</p>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || hasAnyDateWarning}
                className={`w-full py-4 px-6 rounded-2xl font-black uppercase tracking-wider text-sm transition-all shadow-xl flex items-center justify-center gap-2 ${
                  hasAnyDateWarning
                    ? 'bg-white/10 text-white/40 cursor-not-allowed border border-white/10'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/25 active:scale-98'
                }`}
              >
                {isSubmitting ? (
                  <span>Securing Your Reservation...</span>
                ) : (
                  <>
                    <span>Book Entire Trip (₹{safeGrandTotal.toLocaleString('en-IN')})</span>
                    <ChevronRight size={18} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-white/40 text-center">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>100% Secure reservation guarantee. Instant booking vouchers generated.</span>
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN: City-grouped summary + Price breakdown */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#07132B]/80 border border-white/10 rounded-3xl p-4 sm:p-6 backdrop-blur-xl shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <h3 className="font-bold text-white uppercase tracking-wider text-xs">
                  Expedition Itinerary ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </h3>
                <span className="text-[11px] text-cyan-300 font-mono">
                  {cityGroups.length} {cityGroups.length === 1 ? 'Destination' : 'Destinations'}
                </span>
              </div>

              {/* Grouped by destination */}
              <div className="space-y-5 max-h-[480px] overflow-y-auto pr-1">
                {cityGroups.map((group) => (
                  <div key={group.destinationId} className="border border-white/10 rounded-2xl p-4 bg-black/40">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <MapPin size={15} className="text-cyan-400" />
                        <span className="font-bold text-sm text-white">{group.destinationName}</span>
                        <span className="text-[11px] text-white/40">({group.items.length})</span>
                      </div>
                      <span className="text-xs font-mono text-cyan-300 font-bold">
                        Subtotal — ₹{(group.subtotal ?? 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {group.items.map((item) => (
                        <div key={item.cartItemId} className="flex gap-3 text-xs">
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-white/10">
                            <Image
                              src={item.item.image}
                              alt={item.item.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="text-white font-medium text-xs line-clamp-1">{item.item.title}</h4>
                            <div className="text-[11px] text-white/50 flex items-center gap-2 mt-0.5">
                              {item.item.type === 'stay' ? (
                                <>
                                  <span>{item.startDate ? `${item.startDate} → ${item.endDate}` : 'No date'}</span>
                                  <span>•</span>
                                  <span>{item.nights || 1}N</span>
                                </>
                              ) : (
                                <>
                                  <span>{item.startDate || 'Date required'}</span>
                                  {item.timeSlot && <span>• {item.timeSlot}</span>}
                                </>
                              )}
                            </div>
                            <div className="text-cyan-400 font-mono text-xs font-semibold mt-1">
                              ₹{(item.calculatedPrice ?? 0).toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculation breakdown */}
              <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs">
                <div className="flex justify-between text-white/70">
                  <span>Items Subtotal</span>
                  <span className="font-mono text-white">₹{safeSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Service Fee</span>
                  <span className="font-mono text-white">₹{safeServiceFee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>GST (Slab-based Govt. Tax)</span>
                  <span className="font-mono text-white">₹{safeGstAmount.toLocaleString('en-IN')}</span>
                </div>
                {safeDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedCoupon})</span>
                    <span className="font-mono">-₹{safeDiscountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                  <span className="font-bold text-white uppercase tracking-wider text-xs">Total Payable</span>
                  <div className="text-right">
                    <span className="text-2xl font-black font-mono text-cyan-300">
                      ₹{safeGrandTotal.toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[10px] text-white/40">Includes all taxes and service fees</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
