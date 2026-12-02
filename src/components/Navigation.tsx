'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/context/LocaleContext';
import { Locale, CurrencyCode, LOCALES, CURRENCIES } from '@/lib/i18n';

import { Search, Compass, MountainSnow, Hotel, Sparkles, User, Backpack } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';
import { useAuth } from '@/context/AuthContext';

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { locale, setLocale, currency, setCurrency, t } = useLocale();
  const { itemCount } = useTripCart();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Escape key & background scroll lock for accessible mobile menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <nav className={`nav ${isScrolled ? 'nav--glass' : 'nav--transparent'}`} id="main-nav">
      <div className="nav__inner">
        <Link href="/" className="nav__logo">
          TRIP<span>JUGAADU</span>
        </Link>

        <div className="nav__links">
          <Link href="/explore" className="nav__link">{t('nav.explore')}</Link>
          <Link href="/adventures" className="nav__link">{t('nav.adventures')}</Link>
          <Link href="/stays" className="nav__link">{t('nav.stays')}</Link>
          <Link href="/experiences" className="nav__link">{t('nav.experiences')}</Link>
        </div>

        <div className="nav__actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Currency Switcher (shown inline on Tablet/MacBook, inside menu on small phones) */}
          <div className="hidden md:block relative">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Select currency"
              style={{
                background: 'rgba(1, 6, 17, 0.75)',
                color: '#F8FAFC',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
              }}
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code} style={{ background: '#0a101d', color: '#fff' }}>
                  {CURRENCIES[code].symbol} {code}
                </option>
              ))}
            </select>
          </div>

          {/* Language Switcher (shown inline on Tablet/MacBook, inside menu on small phones) */}
          <div className="hidden md:block relative">
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              aria-label="Select language"
              style={{
                background: 'rgba(1, 6, 17, 0.75)',
                color: '#F8FAFC',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
              }}
            >
              {(Object.keys(LOCALES) as Locale[]).map((loc) => (
                <option key={loc} value={loc} style={{ background: '#0a101d', color: '#fff' }}>
                  {LOCALES[loc].label}
                </option>
              ))}
            </select>
          </div>

          {/* Single Unified Trip Builder Link in Header */}
          <Link
            href="/trip-builder"
            aria-label={`Trip Builder, ${itemCount} items`}
            className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 border ${
              pathname === '/trip-builder' || itemCount > 0
                ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950'
                : 'bg-white/5 border-white/15 text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <Backpack size={14} />
            <span>Trip Builder</span>
            {itemCount > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          <Link href="/search" className="btn btn--ghost btn--sm" aria-label="Search">
            <Search size={16} strokeWidth={1.8} />
          </Link>

          {!isAuthenticated ? (
            <>
              <Link href="/login" className="btn btn--ghost btn--sm nav__login-desktop">
                {t('nav.login')}
              </Link>

              <Link href="/signup" className="btn btn--secondary btn--sm">
                Sign Up
              </Link>
            </>
          ) : (
            <Link href="/dashboard" className="btn btn--secondary btn--sm inline-flex items-center gap-1.5">
              <User size={14} strokeWidth={2} />
              <span>{user?.firstName || t('nav.dashboard')}</span>
            </Link>
          )}

          <button
            type="button"
            className={`nav__hamburger ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal={mobileMenuOpen ? true : undefined}
        aria-label="Mobile navigation menu"
        className={`nav__mobile-menu ${mobileMenuOpen ? 'active' : ''}`}
      >
        <Link href="/explore" className="nav__mobile-link">
          <Compass size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
          {t('nav.explore')}
        </Link>
        <Link href="/adventures" className="nav__mobile-link">
          <MountainSnow size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
          {t('nav.adventures')}
        </Link>
        <Link href="/stays" className="nav__mobile-link">
          <Hotel size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
          {t('nav.stays')}
        </Link>
        <Link href="/experiences" className="nav__mobile-link">
          <Sparkles size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
          {t('nav.experiences')}
        </Link>
        <Link
          href="/trip-builder"
          onClick={() => setMobileMenuOpen(false)}
          className="nav__mobile-link flex items-center justify-between w-full text-left"
        >
          <span className="flex items-center">
            <Backpack size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
            Trip Builder
          </span>
          {itemCount > 0 && (
            <span className="bg-cyan-400 text-black text-xs font-bold px-2 py-0.5 rounded-full">
              {itemCount}
            </span>
          )}
        </Link>
        {isAuthenticated ? (
          <Link href="/dashboard" className="nav__mobile-link">
            <User size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
            {user?.firstName ? `${user.firstName}'s Dashboard` : t('nav.dashboard')}
          </Link>
        ) : (
          <>
            <Link href="/login" className="nav__mobile-link">
              <User size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
              {t('nav.login')}
            </Link>
            <Link href="/signup" className="nav__mobile-link">
              <User size={16} strokeWidth={1.8} className="inline mr-2 text-[var(--color-accent)]" />
              Create Account
            </Link>
          </>
        )}

        {/* Currency & Language Controls on Mobile Phones */}
        <div className="pt-3 mt-2 border-t border-white/10 grid grid-cols-2 gap-2 md:hidden">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            aria-label="Mobile currency selector"
            className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-white"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
              <option key={code} value={code} className="bg-[#0a101d] text-white">
                {CURRENCIES[code].symbol} {code}
              </option>
            ))}
          </select>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            aria-label="Mobile language selector"
            className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-white"
          >
            {(Object.keys(LOCALES) as Locale[]).map((loc) => (
              <option key={loc} value={loc} className="bg-[#0a101d] text-white">
                {LOCALES[loc].label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </nav>
  );
}
