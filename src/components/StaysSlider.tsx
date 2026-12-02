'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  ArrowRight,
  Wifi,
  Waves,
  Sparkles,
  Flame,
  Coffee,
  Utensils,
  MessageCircle
} from 'lucide-react';
import { AddToTripButton } from '@/components/trip-cart/AddToTripButton';
import { BookableItem, resolveDestinationMeta } from '@/lib/tripCartTypes';

/* ============================================================
   STAYS DATA STRUCTURE
   Styled to match the "Go Beyond the Checklist" poster-card theme
   ============================================================ */

export type AmenityIconKey =
  | 'wifi'
  | 'pool'
  | 'spa'
  | 'fireplace'
  | 'bonfire'
  | 'dining'
  | 'breakfast';

export interface StayCardItem {
  id: string;
  name: string;
  location: string;
  locationTag: string; // Uppercase subtitle (e.g. 'RISHIKESH')
  category: string;    // Badge label (e.g. 'RIVERSIDE RETREAT')
  accent: 'warm' | 'green' | 'violet' | 'cyan'; // Badge color variant
  price: string;       // Formatted price (e.g. 'FROM ₹6,499')
  numericPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  amenities: Array<{ label: string; iconKey: AmenityIconKey }>;
  description: string;
  bookingLink: string;
  whatsappNumber: string;
}

export const STAYS_DATA: StayCardItem[] = [
  {
    id: 'riverside-retreat',
    name: 'Riverside Luxury Retreat & Glass Spa',
    location: 'Tapovan, Rishikesh',
    locationTag: 'RISHIKESH',
    category: 'Riverside Retreat',
    accent: 'warm',
    price: 'FROM ₹6,499',
    numericPrice: 6499,
    rating: 4.8,
    reviewCount: 142,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Ganges Pool', iconKey: 'pool' },
      { label: 'Ayurvedic Spa', iconKey: 'spa' },
      { label: 'Fiber Wi-Fi', iconKey: 'wifi' }
    ],
    description: 'Suspended over the emerald bend of the Ganges with private cliff balconies and sunrise yoga.',
    bookingLink: '/stay/riverside-retreat',
    whatsappNumber: '919876543210'
  },
  {
    id: 'tehri-floating-huts',
    name: 'Tehri Floating Eco Huts & Houseboats',
    location: 'Tehri Lake, Uttarakhand',
    locationTag: 'TEHRI LAKE',
    category: 'Floating Eco Villa',
    accent: 'green',
    price: 'FROM ₹5,500',
    numericPrice: 5500,
    rating: 4.8,
    reviewCount: 118,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Lake Balcony', iconKey: 'pool' },
      { label: 'Fresh Trout Dining', iconKey: 'dining' },
      { label: 'Speedboat Transfer', iconKey: 'wifi' }
    ],
    description: 'Wake up floating on the calm emerald waters of Tehri Lake with uninterrupted Himalayan reflections.',
    bookingLink: '/stay/tehri-floating-huts',
    whatsappNumber: '919876543211'
  },
  {
    id: 'mountain-lodge',
    name: 'Snow Pine Mountain Lodge & Hearth',
    location: 'Old Manali, Himachal',
    locationTag: 'OLD MANALI',
    category: 'Mountain Chalet',
    accent: 'warm',
    price: 'FROM ₹4,999',
    numericPrice: 4999,
    rating: 4.6,
    reviewCount: 164,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Stone Hearth', iconKey: 'fireplace' },
      { label: 'Orchard View', iconKey: 'breakfast' },
      { label: 'High-Speed Wi-Fi', iconKey: 'wifi' }
    ],
    description: 'Traditional wood-and-stone alpine chalets with crackling hearths and sweeping Rohtang views.',
    bookingLink: '/stay/mountain-lodge',
    whatsappNumber: '919876543212'
  },
  {
    id: 'heritage-villa',
    name: 'Portuguese Heritage Villa & Courtyard',
    location: 'Assagao, Goa',
    locationTag: 'ASSAGAO, GOA',
    category: 'Colonial Manor',
    accent: 'violet',
    price: 'FROM ₹9,200',
    numericPrice: 9200,
    rating: 4.7,
    reviewCount: 188,
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Private Pool', iconKey: 'pool' },
      { label: 'Chef on Call', iconKey: 'dining' },
      { label: 'Garden Verandah', iconKey: 'wifi' }
    ],
    description: 'Restored 18th-century Portuguese estate with red-oxide floors, azulejo tiles, and private plunge pool.',
    bookingLink: '/stay/heritage-villa',
    whatsappNumber: '919876543213'
  },
  {
    id: 'pangong-stargazer',
    name: 'Pangong Tso Stargazer Glamping Domes',
    location: 'Spangmik, Ladakh',
    locationTag: 'LADAKH',
    category: 'Stargazer Glamping',
    accent: 'cyan',
    price: 'FROM ₹4,200',
    numericPrice: 4200,
    rating: 4.9,
    reviewCount: 206,
    image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Lakefront Deck', iconKey: 'pool' },
      { label: 'Skyline Dome', iconKey: 'spa' },
      { label: 'Hot Buffet Meals', iconKey: 'dining' }
    ],
    description: 'Insulated geodesic domes perched on the shoreline of Pangong Tso at 14,270 ft for Milky Way stargazing.',
    bookingLink: '/stay/pangong-stargazer',
    whatsappNumber: '919876543214'
  },
  {
    id: 'whispering-deodars',
    name: 'Whispering Deodars Glass Chalet',
    location: 'Solang Valley, Manali',
    locationTag: 'SOLANG VALLEY',
    category: 'Glass Chalet',
    accent: 'cyan',
    price: 'FROM ₹7,200',
    numericPrice: 7200,
    rating: 4.9,
    reviewCount: 124,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Glass Skylight', iconKey: 'fireplace' },
      { label: 'Valley Jacuzzi', iconKey: 'pool' },
      { label: 'Private Butler', iconKey: 'breakfast' }
    ],
    description: 'Floor-to-ceiling glass chalets nestled in deodar woods with uninterrupted glacier stargazing.',
    bookingLink: '/stay/whispering-deodars',
    whatsappNumber: '919876543215'
  },
  {
    id: 'alpine-camp',
    name: 'Kasol Alpine Eco Camp & Bonfire',
    location: 'Chalal, Kasol',
    locationTag: 'PARVATI VALLEY',
    category: 'Riverside Camp',
    accent: 'green',
    price: 'FROM ₹2,800',
    numericPrice: 2800,
    rating: 4.5,
    reviewCount: 96,
    image: 'https://images.unsplash.com/photo-1618767689160-da3fb810aad7?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Night Bonfire', iconKey: 'bonfire' },
      { label: 'Acoustic Yard', iconKey: 'breakfast' },
      { label: 'Trek Guides', iconKey: 'spa' }
    ],
    description: 'Riverside wooden cabins nestled between ancient pine groves across the Parvati suspension bridge.',
    bookingLink: '/stay/alpine-camp',
    whatsappNumber: '919876543216'
  },
  {
    id: 'savoy-palace',
    name: 'The Savoy Heritage Palace & Spa',
    location: 'Library Chowk, Mussoorie',
    locationTag: 'MUSSOORIE',
    category: 'Historic Palace',
    accent: 'violet',
    price: 'FROM ₹8,500',
    numericPrice: 8500,
    rating: 4.8,
    reviewCount: 172,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=640&q=75',
    amenities: [
      { label: 'Victorian Hall', iconKey: 'dining' },
      { label: 'Heated Suites', iconKey: 'fireplace' },
      { label: 'Historic Bar', iconKey: 'wifi' }
    ],
    description: 'Historic 1902 luxury palace hosting royalty with antique chandeliers, manicured lawns, and Doon valley vistas.',
    bookingLink: '/stay/savoy-palace',
    whatsappNumber: '919876543217'
  }
];

function renderAmenityIcon(key: AmenityIconKey) {
  switch (key) {
    case 'wifi':
      return <Wifi size={12} className="text-cyan-400 shrink-0" />;
    case 'pool':
      return <Waves size={12} className="text-cyan-400 shrink-0" />;
    case 'spa':
      return <Sparkles size={12} className="text-cyan-400 shrink-0" />;
    case 'fireplace':
      return <Flame size={12} className="text-amber-400 shrink-0" />;
    case 'bonfire':
      return <Flame size={12} className="text-orange-400 shrink-0" />;
    case 'dining':
      return <Utensils size={12} className="text-cyan-400 shrink-0" />;
    case 'breakfast':
      return <Coffee size={12} className="text-amber-300 shrink-0" />;
    default:
      return <Sparkles size={12} className="text-cyan-400 shrink-0" />;
  }
}

export default function StaysSlider() {
  const router = useRouter();
  const items: StayCardItem[] = STAYS_DATA;

  const headerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Heading reveal on entry state (defaults to true so heading is always visible)
  const [headingRevealed, setHeadingRevealed] = useState(true);

  // Scroll button and progress state
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Hover & mobile expand states
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(null);

  // Mouse drag-to-scroll state
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  // 1. Heading Reveal on Entry & Navbar Active Link Highlight
  useEffect(() => {
    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setHeadingRevealed(true);
    }

    const headerEl = headerRef.current;
    const sectionEl = document.getElementById('stay');

    // Heading IntersectionObserver (reveal on entry)
    let headerObserver: IntersectionObserver | null = null;
    if (headerEl) {
      headerObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setHeadingRevealed(true);
            headerEl.classList.add('reveal--visible');
            headerObserver?.unobserve(headerEl);
          }
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
      );
      headerObserver.observe(headerEl);
    }

    // Nav Link highlight observer
    const updateNavHighlight = (active: boolean) => {
      const links = document.querySelectorAll<HTMLElement>(
        'a[href="#stay"], a[href="/stays"], a[href="#stays"]'
      );
      links.forEach((link) => {
        if (active) {
          link.classList.add('nav__link--active');
          link.style.color = 'var(--foreground-accent-high-contrast, #38BDF8)';
        } else {
          link.classList.remove('nav__link--active');
          link.style.color = '';
        }
      });
    };

    let sectionObserver: IntersectionObserver | null = null;
    if (sectionEl) {
      sectionObserver = new IntersectionObserver(
        ([entry]) => {
          updateNavHighlight(entry.isIntersecting);
        },
        { threshold: 0.2 }
      );
      sectionObserver.observe(sectionEl);
    }

    return () => {
      headerObserver?.disconnect();
      sectionObserver?.disconnect();
      updateNavHighlight(false);
    };
  }, []);

  // 2. Track horizontal scroll boundaries & progress bar
  const updateScrollState = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 15);

    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      const progress = (scrollLeft / maxScroll) * 100;
      setScrollProgress(Math.min(100, Math.max(0, progress)));
    } else {
      setScrollProgress(100);
    }
  }, []);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  // 3. Mobile tap-outside dismiss
  useEffect(() => {
    const handleTapOutside = (e: MouseEvent | TouchEvent) => {
      if (sliderRef.current && !sliderRef.current.contains(e.target as Node)) {
        setExpandedMobileId(null);
      }
    };
    document.addEventListener('pointerdown', handleTapOutside);
    return () => document.removeEventListener('pointerdown', handleTapOutside);
  }, []);

  // Smooth scroll
  const scroll = (direction: 'left' | 'right') => {
    if (!sliderRef.current) return;
    const cardWidth = 330;
    sliderRef.current.scrollBy({
      left: direction === 'left' ? -cardWidth : cardWidth,
      behavior: 'smooth'
    });
  };

  // Keyboard arrow keys
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scroll('right');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scroll('left');
    }
  };

  // Mouse Drag to Scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!sliderRef.current) return;
    setIsMouseDown(true);
    setHasDragged(false);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeftState(sliderRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDown || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 6) {
      setHasDragged(true);
    }
    sliderRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsMouseDown(false);
  };

  // Navigation handlers
  const handleCardClick = (bookingLink: string) => {
    if (hasDragged) return;
    router.push(bookingLink);
  };

  const handleCardTapMobile = (stayId: string, bookingLink: string, e: React.MouseEvent) => {
    if (hasDragged) {
      e.preventDefault();
      return;
    }
    if (window.innerWidth < 768) {
      if (expandedMobileId === stayId) {
        router.push(bookingLink);
      } else {
        setExpandedMobileId(stayId);
      }
    }
  };

  return (
    <div className="w-full relative" aria-labelledby="stays-section-heading">

      {/* ── HEADING (Reveals on Entry with smooth translateY & opacity) ── */}
      <div
        ref={headerRef}
        className={`section__header reveal ${
          headingRevealed ? 'reveal--visible' : ''
        } flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6`}
      >
        <div>
          <h2 id="stays-section-heading" className="section__title">
            Stay Somewhere Worth Remembering
          </h2>
          <p className="section__subtitle">
            Handpicked boutique retreats, floating lake villas, and mountain lodges across India.
          </p>
        </div>

        {/* Carousel Arrow Controls */}
        <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous Stays"
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
              canScrollLeft
                ? 'border-white/20 bg-white/5 text-white hover:bg-cyan-400 hover:text-black hover:border-cyan-300 shadow-md active:scale-95'
                : 'border-white/5 bg-transparent text-white/20 cursor-not-allowed'
            }`}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            aria-label="Next Stays"
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
              canScrollRight
                ? 'border-white/20 bg-white/5 text-white hover:bg-cyan-400 hover:text-black hover:border-cyan-300 shadow-md active:scale-95'
                : 'border-white/5 bg-transparent text-white/20 cursor-not-allowed'
            }`}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* ── HORIZONTAL TRACK: FORCED ROW FLEX LAYOUT (Never Stacks in Column) ── */}
      <div
        ref={sliderRef}
        role="region"
        aria-label="Stays Horizontal Scroll"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className={`stays-scroll flex flex-row flex-nowrap items-stretch gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pt-2 pb-8 px-1 select-none ${
          isMouseDown ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          alignItems: 'stretch',
          gap: '20px',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          width: '100%',
        }}
      >
        {items.map((stay) => {
          const isHovered = hoveredCardId === stay.id;
          const isMobileExpanded = expandedMobileId === stay.id;
          const isExpanded = isHovered || isMobileExpanded;
          const isAnyHovered = hoveredCardId !== null && hoveredCardId !== stay.id;

          // WhatsApp link
          const cleanPhone = stay.whatsappNumber.replace(/[^0-9]/g, '');
          const waText = encodeURIComponent(`Hi, I'm interested in ${stay.name}`);
          const waLink = `https://wa.me/${cleanPhone}?text=${waText}`;

          // Badge variant class matching the screenshot
          const badgeClass =
            stay.accent === 'warm'
              ? 'badge badge--warm'
              : stay.accent === 'green'
              ? 'badge badge--green'
              : stay.accent === 'violet'
              ? 'badge badge--violet'
              : 'badge';

          // Map to standard BookableItem for Trip Builder
          const city =
            stay.locationTag.includes('RISHIKESH') ? 'Rishikesh' :
            stay.locationTag.includes('MANALI') ? 'Manali' :
            stay.locationTag.includes('GOA') ? 'Goa' :
            stay.locationTag.includes('JAIPUR') ? 'Jaipur' :
            stay.locationTag.includes('MUNNAR') ? 'Munnar' :
            stay.locationTag.includes('TEHRI') ? 'Tehri Lake' :
            stay.location.split(',').pop()?.trim() || 'Himalayas';

          const stayDest = resolveDestinationMeta(city || stay.location);
          const bookableStay: BookableItem = {
            id: `stay-${stay.id}`,
            itemId: stay.id,
            itemType: 'STAY',
            type: 'stay',
            destinationId: stayDest.destinationId,
            destinationName: stayDest.destinationName,
            city: stayDest.destinationName,
            title: stay.name,
            image: stay.image,
            price: stay.numericPrice,
            priceUnit: 'per night',
            duration: 'Min 1 Night',
            maxGuests: 6,
            description: stay.description
          };

          return (
            <div
              key={stay.id}
              tabIndex={0}
              onMouseEnter={() => setHoveredCardId(stay.id)}
              onMouseLeave={() => setHoveredCardId(null)}
              onFocus={() => setHoveredCardId(stay.id)}
              onBlur={() => setHoveredCardId(null)}
              onClick={(e) => handleCardTapMobile(stay.id, stay.bookingLink, e)}
              aria-label={`View ${stay.name}, ${stay.location}`}
              style={{
                display: 'block',
                position: 'relative',
                width: '310px',
                minWidth: '280px',
                maxWidth: '320px',
                height: '440px',
                flex: '0 0 310px',
                flexShrink: 0,
                scrollSnapAlign: 'start',
              }}
              className={`card--poster relative rounded-[var(--radius-lg)] overflow-hidden cursor-pointer transition-all duration-500 ease-out focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none shrink-0 ${
                isExpanded
                  ? 'scale-[1.05] -translate-y-2 z-20 border-cyan-400 shadow-[0_20px_50px_rgba(0,0,0,0.9),0_0_30px_rgba(6,182,212,0.35)]'
                  : isAnyHovered
                  ? 'border-white/5 opacity-60 blur-[0.2px] brightness-90 shadow-md'
                  : 'border-[var(--border-color)] hover:border-white/20 shadow-xl'
              }`}
            >
              {/* ── IMAGE ANIMATES ON HOVER (Slow Zoom) ── */}
              <img
                src={stay.image}
                alt={stay.name}
                loading="lazy"
                decoding="async"
                onClick={() => handleCardClick(stay.bookingLink)}
                className={`card__image absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out ${
                  isExpanded ? 'scale-110 brightness-105' : 'scale-100'
                }`}
              />

              {/* ── OVERLAY ANIMATES ON HOVER (Cinematic Gradient Shift) ── */}
              <div
                className={`card__overlay absolute inset-0 pointer-events-none transition-all duration-500 ease-out`}
                style={{
                  background: isExpanded
                    ? 'linear-gradient(to bottom, rgba(1, 6, 17, 0.85) 0%, rgba(1, 6, 17, 0.18) 25%, rgba(1, 6, 17, 0.70) 55%, rgba(1, 6, 17, 0.98) 100%)'
                    : 'linear-gradient(to bottom, rgba(1, 6, 17, 0.70) 0%, rgba(1, 6, 17, 0.15) 30%, rgba(1, 6, 17, 0.55) 60%, rgba(1, 6, 17, 0.95) 100%)',
                }}
              />

              {/* ── TOP METADATA BAR (Category Badge + Starting Price + Add to Trip) ── */}
              <div className="card__top-meta z-10 flex items-center justify-between pointer-events-none">
                <span className={badgeClass}>
                  {stay.category}
                </span>

                <div className="flex items-center gap-1.5 pointer-events-auto">
                  <span className="label label--accent flex items-center gap-1">
                    <Star size={10} className="fill-amber-400 text-amber-400 inline" />
                    <span>{stay.price}</span>
                  </span>
                  <AddToTripButton item={bookableStay} variant="icon-only" />
                </div>
              </div>

              {/* ── CARD CONTENT (Title, Subtitle, Description, CTA) ── */}
              <div
                className="card__content z-10 pointer-events-none"
                style={{ padding: 'var(--space-5)' }}
              >
                {/* Bebas Neue Condensed Display Title */}
                <h4 className="card__title leading-tight line-clamp-2">
                  {stay.name}
                </h4>

                {/* Bright Cyan Tracked Subtitle */}
                <p className="card__subtitle">
                  {stay.locationTag}
                </p>

                {/* 2-line Description */}
                <p
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--text-muted)',
                    margin: 'var(--space-2) 0',
                    lineHeight: '1.4'
                  }}
                  className="line-clamp-2"
                >
                  {stay.description}
                </p>

                {/* CTA Link with Arrow Transition */}
                <span className="card__cta flex items-center gap-1">
                  Explore <ArrowRight size={13} strokeWidth={2} className="btn-arrow" />
                </span>
              </div>

              {/* ── HOVER ACTION DRAWER (Amenities, Book Now & WhatsApp) ── */}
              <div
                className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-[#040e22]/98 to-[#07132b]/95 p-5 pt-5 border-t border-cyan-500/40 shadow-2xl transition-all duration-350 ease-out ${
                  isExpanded
                    ? 'translate-y-0 opacity-100 pointer-events-auto'
                    : 'translate-y-full opacity-0 pointer-events-none'
                }`}
              >
                {/* Rating & Review Summary */}
                <div className="flex items-center justify-between mb-2 text-xs">
                  <span className="font-bold text-amber-300 flex items-center gap-1">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    <span>{stay.rating.toFixed(1)}</span>
                    <span className="text-white/40 font-normal">({stay.reviewCount} reviews)</span>
                  </span>
                  <span className="text-[10px] text-cyan-400 uppercase font-mono tracking-wider font-extrabold">
                    {stay.location}
                  </span>
                </div>

                {/* 3 Amenity Badges */}
                <div className="grid grid-cols-3 gap-1.5 mb-2.5">
                  {stay.amenities.map((a, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-medium text-white/85 truncate"
                      title={a.label}
                    >
                      {renderAmenityIcon(a.iconKey)}
                      <span className="truncate">{a.label}</span>
                    </div>
                  ))}
                </div>

                {/* Actions: "Add to Trip" + "Book now" + "WhatsApp" */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <AddToTripButton item={bookableStay} className="w-full text-xs" />
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={stay.bookingLink}
                      onClick={(e) => e.stopPropagation()}
                      className="py-2 px-3 rounded-lg bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 shadow-md shadow-cyan-500/25 transition-all text-center"
                    >
                      <span>Book now</span>
                      <ArrowRight size={12} />
                    </Link>

                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="py-2 px-3 rounded-lg bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 shadow-md shadow-emerald-500/25 transition-all text-center"
                      title={`Enquire about ${stay.name} on WhatsApp`}
                    >
                      <MessageCircle size={13} className="fill-black text-black" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* ── SLIDE PROGRESS INDICATOR BAR ── */}
      <div className="w-full flex flex-col items-center justify-center -mt-2 mb-2">
        <div className="w-36 sm:w-56 h-1 rounded-full bg-white/10 overflow-hidden relative">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-teal-300 rounded-full transition-all duration-150 ease-out"
            style={{ width: `${Math.max(12, scrollProgress)}%` }}
          />
        </div>
        <span className="text-[10px] text-white/40 font-mono mt-1.5 uppercase tracking-wider">
          Swipe or drag to explore ({items.length} stays)
        </span>
      </div>

    </div>
  );
}
