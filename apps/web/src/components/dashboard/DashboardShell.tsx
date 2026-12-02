'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Building2,
  Compass,
  Heart,
  LayoutDashboard,
  Lock,
  Map,
  Search,
  Settings,
  Ticket,
  User,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAccountData } from '@/context/AccountDataContext';
import { LoadingState } from './States';
import { ProfileMenu } from './ProfileMenu';

interface DashboardShellProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/trips', label: 'My Trips', icon: Map },
  { href: '/bookings', label: 'Bookings', icon: Ticket },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({ title, subtitle, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { unreadNotificationsCount } = useAccountData();
  const [searchQuery, setSearchQuery] = useState('');

  if (isLoading) {
    return (
      <div className="pt-24 pb-20 px-4 min-h-screen bg-[#010611]">
        <LoadingState />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="pt-28 pb-20 px-4 min-h-screen bg-[#010611] flex items-center justify-center">
        <div className="w-full max-w-md rounded-3xl border border-white/12 bg-[#071B3A]/55 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[#38BDF8] flex items-center justify-center mx-auto">
            <Lock size={22} aria-hidden="true" />
          </div>
          <h1
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-xl font-bold text-white normal-case tracking-normal"
          >
            Sign in to open your Travel Command Center
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Access saved multi-city itineraries, digital booking tickets, wishlist items, and preferences.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`}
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="pt-20 pb-24 lg:pb-12 min-h-dvh bg-[#010611]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-4">
          {/* Desktop Command Sidebar */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-3xl border border-white/10 bg-[#071B3A]/45 p-5 sticky top-24">
            <div>
              <div className="pb-4 mb-4 border-b border-white/10">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
                  Travel Command Center
                </span>
                <p className="mt-1 text-base font-bold text-white truncate">
                  {user.fullName}
                </p>
                <p className="text-xs text-[#94A3B8] truncate">
                  {user.profile.city ? `${user.profile.city}, ${user.profile.country}` : user.email}
                </p>
              </div>

              <nav aria-label="Traveller dashboard navigation" className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const IconComp = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#00AEEF]/18 border border-[#00AEEF]/40 text-white'
                          : 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.05] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <IconComp
                          size={16}
                          className={active ? 'text-[#38BDF8]' : 'text-[#94A3B8]'}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>

                      {item.href === '/notifications' && unreadNotificationsCount > 0 && (
                        <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#00AEEF] text-[#010611] text-[10px] font-bold flex items-center justify-center">
                          {unreadNotificationsCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 space-y-2">
              <Link
                href="/explore"
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#38BDF8] hover:bg-white/[0.05]"
              >
                <Compass size={15} aria-hidden="true" />
                <span>Explore Destinations</span>
              </Link>
              <Link
                href="/provider/dashboard"
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/[0.05]"
              >
                <Building2 size={15} aria-hidden="true" />
                <span>Operator Portal →</span>
              </Link>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <div className="lg:col-span-9 space-y-6 min-w-0">
            {/* Compact Dashboard Action Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#071B3A]/60 border border-white/12 focus:border-[#00AEEF] text-xs text-white placeholder-[#94A3B8] outline-none"
                />
              </form>

              <div className="flex items-center justify-end gap-2.5">
                <Link
                  href="/wishlist"
                  aria-label="Wishlist"
                  className="w-9 h-9 rounded-full bg-[#071B3A]/70 border border-white/12 hover:border-[#00AEEF]/40 text-[#CBD5E1] hover:text-white flex items-center justify-center transition-colors"
                >
                  <Heart size={15} aria-hidden="true" />
                </Link>

                <Link
                  href="/notifications"
                  aria-label={`Notifications (${unreadNotificationsCount} unread)`}
                  className="relative w-9 h-9 rounded-full bg-[#071B3A]/70 border border-white/12 hover:border-[#00AEEF]/40 text-[#CBD5E1] hover:text-white flex items-center justify-center transition-colors"
                >
                  <Bell size={15} aria-hidden="true" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00AEEF] text-[#010611] text-[9px] font-bold flex items-center justify-center">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </Link>

                <ProfileMenu />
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
        aria-label="Mobile dashboard navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#010611]/95 backdrop-blur-md border-t border-white/12 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { href: '/dashboard', label: 'Hub', icon: LayoutDashboard },
            { href: '/trips', label: 'Trips', icon: Map },
            { href: '/bookings', label: 'Tickets', icon: Ticket },
            { href: '/wishlist', label: 'Saved', icon: Heart },
            { href: '/profile', label: 'Profile', icon: User },
          ].map((item) => {
            const IconComp = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`));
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
