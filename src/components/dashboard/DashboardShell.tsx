'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Bell,
  Compass,
  CreditCard,
  Heart,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  Map,
  MessageSquareText,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Ticket,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAccountData } from '@/context/AccountDataContext';
import { computeTravelPassport } from '@/lib/auth/profileMetrics';
import { ProfileSkeleton } from './States';
import { ProfileMenu } from './ProfileMenu';

interface DashboardShellProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

interface SidebarLinkItem {
  href: string;
  matchPath: string;
  matchTab?: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
}

function DashboardShellInner({ title, subtitle, children }: DashboardShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const {
    trips,
    bookings,
    wishlist,
    reviews,
    unreadNotificationsCount,
  } = useAccountData();
  const [searchQuery, setSearchQuery] = useState('');

  const passport = useMemo(() => {
    if (!user) return null;
    return computeTravelPassport(user, trips, bookings, wishlist, reviews);
  }, [user, trips, bookings, wishlist, reviews]);

  if (isLoading) {
    return (
      <div className="pt-20 pb-20 min-h-screen bg-[#010611]">
        <ProfileSkeleton />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="pt-28 pb-20 px-4 min-h-screen bg-[#010611] flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#071B3A]/55 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#00AEEF]/12 border border-[#00AEEF]/30 text-[#38BDF8] flex items-center justify-center mx-auto">
            <Lock size={20} aria-hidden="true" />
          </div>
          <h1
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-xl font-bold text-white normal-case tracking-normal"
          >
            Sign in to open your Travel Command Center
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Manage itineraries, booking vouchers, saved places, wallet credits, and security settings in one place.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname || '/profile')}`}
              className="px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] font-bold text-xs uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2"
            >
              <span>Sign In</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link
              href="/signup"
              className="px-6 py-3 rounded-xl border border-white/15 hover:border-white/30 text-white font-semibold text-xs uppercase tracking-[0.08em]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentTab = searchParams?.get('tab') || '';

  const navGroups: { group: string; items: SidebarLinkItem[] }[] = [
    {
      group: 'Account',
      items: [
        { href: '/profile', matchPath: '/profile', matchTab: '', label: 'Command Center', icon: User },
        { href: '/dashboard', matchPath: '/dashboard', label: 'Travel Overview', icon: LayoutDashboard },
        { href: '/trips', matchPath: '/trips', label: 'My Trips', icon: Map },
        { href: '/bookings', matchPath: '/bookings', label: 'Bookings', icon: Ticket },
        { href: '/wishlist', matchPath: '/wishlist', label: 'Wishlist', icon: Heart },
        { href: '/profile?tab=reviews', matchPath: '/profile', matchTab: 'reviews', label: 'Reviews', icon: MessageSquareText },
      ],
    },
    {
      group: 'Preferences',
      items: [
        { href: '/profile?tab=preferences', matchPath: '/profile', matchTab: 'preferences', label: 'Travel Preferences', icon: SlidersHorizontal },
        { href: '/profile?tab=payments', matchPath: '/profile', matchTab: 'payments', label: 'Wallet & Payments', icon: CreditCard },
        {
          href: '/notifications',
          matchPath: '/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadNotificationsCount,
        },
      ],
    },
    {
      group: 'Security',
      items: [
        { href: '/profile?tab=security', matchPath: '/profile', matchTab: 'security', label: 'Profile & Security', icon: ShieldCheck },
        { href: '/settings', matchPath: '/settings', label: 'Alert & Regional Settings', icon: Settings },
      ],
    },
    {
      group: 'Support',
      items: [
        { href: '/profile?tab=support', matchPath: '/profile', matchTab: 'support', label: 'Help & Support', icon: HelpCircle },
      ],
    },
  ];

  const initials = `${user.firstName?.[0] || 'T'}${user.lastName?.[0] || ''}`.toUpperCase();

  const isItemActive = (item: SidebarLinkItem) => {
    if (item.matchPath === '/profile') {
      if (pathname !== '/profile') return false;
      if (item.matchTab) return currentTab === item.matchTab;
      return !currentTab || currentTab === 'overview' || currentTab === 'personal';
    }
    return (
      pathname === item.matchPath ||
      (item.matchPath !== '/dashboard' && pathname?.startsWith(`${item.matchPath}/`))
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/explore');
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="pt-20 pb-24 lg:pb-12 min-h-dvh bg-[#010611]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-4">
          {/* Desktop Account Sidebar */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sticky top-24">
            {/* Compact Identity Header */}
            <div className="pb-4 mb-4 border-b border-white/10 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-[#00AEEF]/40 bg-[#010611] flex items-center justify-center shrink-0">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-[#38BDF8]">{initials}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
                <p className="text-[11px] font-medium text-[#38BDF8] truncate">
                  {passport
                    ? `${passport.tier} Level 0${passport.level}`
                    : 'TripJugaadu Member'}
                </p>
              </div>
            </div>

            {/* Grouped Navigation */}
            <div className="space-y-5">
              {navGroups.map((section) => (
                <div key={section.group}>
                  <span className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B] block mb-1.5">
                    {section.group}
                  </span>
                  <nav aria-label={`${section.group} navigation`} className="space-y-0.5">
                    {section.items.map((item) => {
                      const IconComp = item.icon;
                      const active = isItemActive(item);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#00AEEF]/14 border border-[#00AEEF]/35 text-white font-semibold'
                              : 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.04] border border-transparent'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <IconComp
                              size={15}
                              className={active ? 'text-[#38BDF8] shrink-0' : 'text-[#94A3B8] shrink-0'}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>

                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#00AEEF] text-[#010611] text-[10px] font-bold flex items-center justify-center shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              ))}
            </div>

            {/* Footer Shortcuts + Separated Sign Out */}
            <div className="mt-6 pt-4 border-t border-white/10 space-y-1.5">
              <Link
                href="/explore"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#38BDF8] hover:bg-white/[0.04] transition-colors"
              >
                <Compass size={15} aria-hidden="true" />
                <span>Explore Destinations</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-300/90 hover:text-red-200 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <div className="lg:col-span-9 space-y-6 min-w-0">
            {/* Compact Top Utility Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
              <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destinations, stays, adventures..."
                  aria-label="Search destinations, stays, adventures"
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#071B3A]/50 border border-white/10 focus:border-[#00AEEF] text-xs text-white placeholder-[#94A3B8] outline-none transition-colors"
                />
              </form>

              <div className="flex items-center justify-between sm:justify-end gap-2.5">
                <div className="flex lg:hidden items-center gap-2 min-w-0">
                  <span className="text-xs font-semibold text-white truncate">
                    {user.firstName}
                  </span>
                  {passport && (
                    <span className="px-2 py-0.5 rounded-md bg-[#00AEEF]/12 border border-[#00AEEF]/30 text-[10px] font-semibold text-[#38BDF8] shrink-0">
                      L0{passport.level}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/wishlist"
                    aria-label="Wishlist"
                    className="w-9 h-9 rounded-xl bg-[#071B3A]/55 border border-white/10 hover:border-[#00AEEF]/40 text-[#CBD5E1] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Heart size={15} aria-hidden="true" />
                  </Link>

                  <Link
                    href="/notifications"
                    aria-label={`Notifications (${unreadNotificationsCount} unread)`}
                    className="relative w-9 h-9 rounded-xl bg-[#071B3A]/55 border border-white/10 hover:border-[#00AEEF]/40 text-[#CBD5E1] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Bell size={15} aria-hidden="true" />
                    {unreadNotificationsCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#00AEEF] text-[#010611] text-[9px] font-bold flex items-center justify-center">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </Link>

                  <ProfileMenu />
                </div>
              </div>
            </div>

            {title && (
              <div>
                <h1
                  style={{ fontFamily: 'var(--font-body)' }}
                  className="text-2xl sm:text-3xl font-bold text-white normal-case tracking-tight"
                >
                  {title}
                </h1>
                {subtitle && <p className="mt-1 text-sm text-[#94A3B8]">{subtitle}</p>}
              </div>
            )}

            {children}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile account navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#010611]/95 backdrop-blur-md border-t border-white/12 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { href: '/profile', label: 'Profile', icon: User },
            { href: '/trips', label: 'Trips', icon: Map },
            { href: '/bookings', label: 'Bookings', icon: Ticket },
            { href: '/wishlist', label: 'Saved', icon: Heart },
            { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
          ].map((item) => {
            const IconComp = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/dashboard' &&
                item.href !== '/profile' &&
                pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center min-h-[44px] py-1.5 rounded-xl text-[10px] font-semibold transition-colors ${
                  active ? 'text-[#38BDF8] bg-[#00AEEF]/10' : 'text-[#94A3B8]'
                }`}
              >
                <IconComp size={17} aria-hidden="true" />
                <span className="mt-0.5">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function DashboardShell(props: DashboardShellProps) {
  return (
    <Suspense
      fallback={
        <div className="pt-20 pb-20 min-h-screen bg-[#010611]">
          <ProfileSkeleton />
        </div>
      }
    >
      <DashboardShellInner {...props} />
    </Suspense>
  );
}
