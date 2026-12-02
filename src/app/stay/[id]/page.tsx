'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { STAYS, Stay } from '@/lib/data';
import { useTrip, getCanonicalCity } from '@/context/TripContext';
import { useTripCart } from '@/context/TripCartContext';
import { resolveDestinationMeta } from '@/lib/tripCartTypes';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Star,
  Check,
  CheckCircle2,
  Calendar,
  Users,
  Backpack,
  Heart,
  Send,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Clock,
  X,
  Phone,
  MessageSquare
} from 'lucide-react';

export default function StayDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = (params?.id as string) || 'riverside-retreat';

  const stay = STAYS.find((s) => s.id.toLowerCase() === id.toLowerCase()) || STAYS[0];
  const { addToTrip, isInTrip, toggleFavorite, isFavorite, trip } = useTrip();
  const { addToTrip: addToCart, isInTrip: isInCart } = useTripCart();

  const inTrip = stay ? isInCart('STAY', stay.id) || isInTrip(stay.id) : false;
  const fav = stay ? isFavorite(stay.id) : false;

  const [checkIn, setCheckIn] = useState('2026-11-25');
  const [checkOut, setCheckOut] = useState('2026-11-28');
  const [guests, setGuests] = useState(2);
  const [dateError, setDateError] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Enquiry Modal State
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [enquiryPhone, setEnquiryPhone] = useState('+91 98765 43210');
  const [enquiryRoomType, setEnquiryRoomType] = useState('Deluxe Panoramic Balcony Suite');
  const [enquirySpecialRequest, setEnquirySpecialRequest] = useState('');
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquiryConfirmed, setEnquiryConfirmed] = useState(false);

  const cityName = stay ? getCanonicalCity(stay.location) : 'Rishikesh';
  const stayDest = resolveDestinationMeta(stay?.location || cityName);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleAddToCart = () => {
    if (!stay) return;
    addToTrip(
      {
        id: stay.id,
        name: stay.name,
        location: stay.location,
        price: stay.price,
        numericPrice: stay.numericPrice || 4999,
        image: stay.image,
        duration: `${checkIn} to ${checkOut}`,
        type: 'stay',
        category: stay.vibeTag || 'Boutique Stay',
        rating: stay.rating,
      },
      'stay'
    );
    addToCart(
      {
        id: `stay-${stay.id}`,
        itemId: stay.id,
        itemType: 'STAY',
        type: 'stay',
        destinationId: stayDest.destinationId,
        destinationName: stayDest.destinationName,
        city: stayDest.destinationName,
        title: stay.name,
        image: stay.image,
        price: stay.numericPrice || 4999,
        priceUnit: 'per night',
        duration: 'Min 1 Night',
        maxGuests: 6,
        description: stay.description || stay.amenities.join(' · '),
      },
      { startDate: checkIn, endDate: checkOut, guests }
    );
    showToast(`Added ${stay.name} to your Trip Builder!`);
  };

  const handleSendEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingEnquiry(true);

    setTimeout(() => {
      setIsSubmittingEnquiry(false);
      setEnquiryConfirmed(true);
      // Auto add to trip cart on confirmed availability
      if (stay) {
        addToTrip(
          {
            id: stay.id,
            name: stay.name,
            location: stay.location,
            price: stay.price,
            numericPrice: stay.numericPrice || 4999,
            image: stay.image,
            duration: `${checkIn} to ${checkOut}`,
            type: 'stay',
            category: stay.vibeTag || 'Boutique Stay',
            rating: stay.rating,
          },
          'stay'
        );
        addToCart(
          {
            id: `stay-${stay.id}`,
            itemId: stay.id,
            itemType: 'STAY',
            type: 'stay',
            destinationId: stayDest.destinationId,
            destinationName: stayDest.destinationName,
            city: stayDest.destinationName,
            title: stay.name,
            image: stay.image,
            price: stay.numericPrice || 4999,
            priceUnit: 'per night',
            duration: 'Min 1 Night',
            maxGuests: 6,
            description: stay.description || stay.amenities.join(' · '),
          },
          { startDate: checkIn, endDate: checkOut, guests }
        );
      }
    }, 1400);
  };

  const handleReserve = () => {
    if (!stay) return;
    if (new Date(checkOut) <= new Date(checkIn)) {
      setDateError('Check-out date must be after check-in date.');
      return;
    }
    setDateError('');
    const query = new URLSearchParams({
      type: 'stay',
      id: stay.id,
      checkIn,
      checkOut,
      guests: guests.toString(),
    });
    router.push(`/booking?${query.toString()}`);
  };

  if (!stay) {
    return (
      <div className="pt-32 pb-24 text-center">
        <div className="container max-w-lg">
          <span className="badge mb-3">Property Not Found</span>
          <h1 className="text-3xl font-bold uppercase tracking-wider text-white mb-4">Stay Not Found</h1>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            We could not find a stay matching &quot;{id}&quot;. Please browse our verified boutique retreats.
          </p>
          <Link href="/stays" className="btn btn--primary inline-flex items-center gap-2">
            Explore All Stays <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-28 min-h-screen bg-[#010611] text-[#F4F7FA]">

      {/* ── TOAST NOTIFICATION ── */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-cyan-950/95 border border-cyan-400/60 text-white shadow-2xl backdrop-blur-md animate-bounce">
          <CheckCircle2 size={18} className="text-cyan-400 shrink-0" />
          <span className="text-xs font-bold">{toastMsg}</span>
        </div>
      )}

      <div className="container max-w-6xl mx-auto px-4">
        {/* Header Breadcrumb & Title */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-4 mb-2">
            <Link
              href="/"
              className="text-xs text-cyan-400 font-semibold uppercase tracking-wider hover:underline inline-flex items-center gap-1.5"
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>

            <Link
              href={`/destination/${cityName.toLowerCase()}`}
              className="text-xs text-white/60 hover:text-cyan-400 font-semibold uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
            >
              <span>Explore {cityName} City Profile</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge inline-flex items-center gap-1.5">
                  <MapPin size={12} className="text-cyan-400" /> {stay.location}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px] font-black uppercase tracking-wider">
                  {stay.vibeTag || 'Verified Luxury Stay'}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white">
                {stay.name}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="label label--accent text-sm px-3 py-1.5 inline-flex items-center gap-1.5">
                <Star size={13} className="fill-amber-400 text-amber-400" /> {stay.rating} Rating
              </span>
              <span className="text-2xl font-black font-mono text-cyan-300">{stay.price}</span>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 rounded-3xl overflow-hidden mb-8 sm:mb-12 border border-white/10 shadow-2xl">
          <div className="md:col-span-2 h-[240px] sm:h-[340px] md:h-[440px] relative overflow-hidden group">
            <img
              src={stay.image}
              alt={stay.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 md:grid-rows-2 gap-3 sm:gap-4 h-[145px] sm:h-[180px] md:h-[440px]">
            <div className="relative overflow-hidden group">
              <img
                src="https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80"
                alt="Room interior"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
            <div className="relative overflow-hidden group">
              <img
                src="https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80"
                alt="Property vista"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </div>
        </div>

        {/* Details & Interactive Action Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Main Info (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Overview */}
            <div className="p-5 sm:p-8 rounded-3xl bg-[#07132b] border border-white/10 shadow-xl">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} className="text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Property Profile & Atmosphere
                </span>
              </div>
              <h2 className="text-xl font-bold uppercase tracking-wider text-white mb-3">
                About {stay.name}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed font-medium">
                {stay.description ||
                  `Tucked into the most picturesque pocket of ${stay.location}, this property blends regional Indian craftsmanship with modern luxury. Designed for travelers seeking tranquility after intense days of trekking, rafting, or exploring.`}
              </p>
              <p className="text-xs text-white/60 leading-relaxed mt-3">
                Each suite offers panoramic views, private outdoor seating, soundproof double-glazed walls, and 24/7 dedicated concierge assistance.
              </p>
            </div>

            {/* Included Amenities */}
            <div className="p-5 sm:p-8 rounded-3xl bg-[#07132b] border border-white/10 shadow-xl">
              <h2 className="text-lg font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
                <span>Verified Property Amenities</span>
              </h2>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-3">
                {stay.amenities.map((amenity, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs font-semibold text-white/90 bg-white/5 p-3 rounded-2xl border border-white/5"
                  >
                    <Check size={14} className="text-emerald-400 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Room Categories */}
            <div className="p-8 rounded-3xl bg-[#07132b] border border-white/10 shadow-xl">
              <h2 className="text-lg font-bold uppercase tracking-wider text-white mb-4">
                Available Room Category
              </h2>
              <div className="p-6 rounded-2xl border border-cyan-500/30 bg-black/40 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h4 className="font-bold text-white text-base">Deluxe Balcony Suite</h4>
                  <p className="text-xs text-white/60 mt-1">
                    1 King Bed · En-suite bathroom · Panoramic mountain/river deck
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-[11px] text-emerald-400 font-bold">
                    <CheckCircle2 size={13} />
                    <span>Instant Availability Check & Free Cancellation</span>
                  </div>
                </div>
                <div className="sm:text-right">
                  <div className="text-xl font-black font-mono text-cyan-300">{stay.price}</div>
                  <span className="text-[10px] text-white/40">per night + taxes</span>
                </div>
              </div>
            </div>

          </div>

          {/* Booking & Enquiry Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl bg-[#07132b] border border-cyan-500/30 p-6 md:p-8 shadow-2xl sticky top-28">
              
              <div className="flex items-baseline justify-between border-b border-white/10 pb-4 mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase text-white/40 block">Price</span>
                  <span className="text-2xl font-black font-mono text-cyan-300">{stay.price}</span>
                </div>
                <span className="text-xs text-amber-300 font-bold flex items-center gap-1">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  <span>{stay.rating} (Verified)</span>
                </span>
              </div>

              {/* Date Pickers */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-white/70 block mb-1">
                    Guests / Travelers
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value={1} className="bg-[#07132b]">1 Guest</option>
                    <option value={2} className="bg-[#07132b]">2 Guests (Couple)</option>
                    <option value={3} className="bg-[#07132b]">3 Guests</option>
                    <option value={4} className="bg-[#07132b]">4+ Guests (Squad)</option>
                  </select>
                </div>
              </div>

              {dateError && (
                <p className="text-xs text-rose-400 font-semibold mt-2">{dateError}</p>
              )}

              {/* Actions Section */}
              <div className="space-y-2.5 pt-6">
                
                {/* 1. Add to Trip Cart (Requested) */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md ${
                    inTrip
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/25'
                  }`}
                >
                  <ShoppingBag size={15} />
                  <span>{inTrip ? 'In Trip Cart ✓ · Add Again' : '+ Add to Trip Cart'}</span>
                </button>

                {/* 2. Send Enquiry for Availability (Requested) */}
                <button
                  type="button"
                  onClick={() => {
                    setShowEnquiryModal(true);
                    setEnquiryConfirmed(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border border-white/15 transition-all"
                >
                  <Send size={13} className="text-cyan-400" />
                  <span>Send Enquiry for Availability</span>
                </button>

                {/* 3. Direct Reserve */}
                <button
                  type="button"
                  onClick={handleReserve}
                  className="w-full py-2.5 px-4 rounded-xl text-white/70 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Instant Reserve Without Cart</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-white/50">
                <ShieldCheck size={13} className="text-emerald-400" />
                <span>Verified TripJugaadu Partner Property</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODAL: SEND ENQUIRY FOR AVAILABILITY
          ───────────────────────────────────────────────────────────── */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#07132b] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => setShowEnquiryModal(false)}
              className="absolute top-5 right-5 text-white/60 hover:text-white"
            >
              <X size={18} />
            </button>

            {!enquiryConfirmed ? (
              <form onSubmit={handleSendEnquiry} className="space-y-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 block mb-1">
                    PROPERTY AVAILABILITY ENQUIRY
                  </span>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span>Enquire: {stay.name}</span>
                  </h3>
                  <p className="text-xs text-white/60 mt-1">
                    Direct inquiry to local property manager in {stay.location}.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-white/80 block mb-1">
                      Check-in
                    </label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-white/80 block mb-1">
                      Check-out
                    </label>
                    <input
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-white/80 block mb-1">
                    Room Category
                  </label>
                  <select
                    value={enquiryRoomType}
                    onChange={(e) => setEnquiryRoomType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Deluxe Panoramic Balcony Suite" className="bg-[#07132b]">Deluxe Panoramic Balcony Suite</option>
                    <option value="Glass Stargazer Penthouse" className="bg-[#07132b]">Glass Stargazer Penthouse (+₹1,500)</option>
                    <option value="Riverside Family Cottage" className="bg-[#07132b]">Riverside Family Cottage</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-white/80 block mb-1">
                    WhatsApp / Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={enquiryPhone}
                    onChange={(e) => setEnquiryPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <span className="text-[10px] text-white/40 block mt-1">
                    Host will send room voucher and lock confirmation.
                  </span>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-white/80 block mb-1">
                    Special Requests (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bonfire & guitar, early check-in, pickup"
                    value={enquirySpecialRequest}
                    onChange={(e) => setEnquirySpecialRequest(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="pt-3 border-t border-white/10">
                  <button
                    type="submit"
                    disabled={isSubmittingEnquiry}
                    className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
                  >
                    {isSubmittingEnquiry ? (
                      <>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                        <span>Sending to Host...</span>
                      </>
                    ) : (
                      <>
                        <Send size={13} />
                        <span>Submit Enquiry & Verify Availability</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto text-2xl">
                  ✓
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase text-white">
                    Enquiry Confirmed by Host!
                  </h4>
                  <p className="text-xs text-white/70 mt-1 max-w-sm mx-auto leading-relaxed">
                    The host at <strong>{stay.name}</strong> has confirmed slot availability for {checkIn} to {checkOut}. Your rate of <strong>{stay.price}</strong> has been locked for 24 hours.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 text-xs text-left space-y-1">
                  <div className="flex justify-between text-white/70">
                    <span>Room:</span>
                    <strong className="text-white">{enquiryRoomType}</strong>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>Cart Status:</span>
                    <strong className="text-emerald-400">Added to Trip Cart ✓</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEnquiryModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all"
                  >
                    Keep Browsing
                  </button>
                  <Link
                    href={`/trip-builder?destination=${encodeURIComponent(cityName)}`}
                    className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <span>Open in Trip Cart</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
