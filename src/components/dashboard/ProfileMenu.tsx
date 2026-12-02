'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  Compass,
  CreditCard,
  Heart,
  HelpCircle,
  LogOut,
  Map,
  Settings,
  SlidersHorizontal,
  Ticket,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function ProfileMenu() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!user) return null;

  const initials = `${user.firstName?.[0] || 'T'}${user.lastName?.[0] || ''}`.toUpperCase();

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.push('/login');
  };

  const links = [
    { href: '/profile', label: 'Travel Command Center', icon: User },
    { href: '/trips', label: 'My Trips', icon: Map },
    { href: '/bookings', label: 'Bookings', icon: Ticket },
    { href: '/wishlist', label: 'Wishlist', icon: Heart },
    { href: '/profile?tab=payments', label: 'Wallet & Payments', icon: CreditCard },
    { href: '/profile?tab=preferences', label: 'Travel Preferences', icon: SlidersHorizontal },
    { href: '/notifications', label: 'Notifications', icon: Bell },
    { href: '/settings', label: 'Account Settings', icon: Settings },
    { href: '/profile?tab=support', label: 'Help & Support', icon: HelpCircle },
  ];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-[#071B3A]/85 border border-white/15 hover:border-[#00AEEF]/45 transition-all"
      >
        <span className="w-7 h-7 rounded-full bg-[#00AEEF]/20 border border-[#00AEEF]/40 text-[#38BDF8] text-xs font-bold flex items-center justify-center">
          {initials}
        </span>
        <span className="hidden sm:inline text-xs font-semibold text-white max-w-[110px] truncate">
          {user.firstName}
        </span>
        <ChevronDown size={14} className="text-[#94A3B8]" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#041024] border border-white/15 shadow-2xl py-2 z-50"
        >
          <div className="px-4 py-2.5 border-b border-white/10">
            <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-[11px] text-[#94A3B8] truncate">{user.email}</p>
          </div>

          <div className="py-1">
            {links.map((item) => {
              const IconComp = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#CBD5E1] hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <IconComp size={14} className="text-[#00AEEF]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-1 border-t border-white/10">
            <Link
              href="/explore"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#38BDF8] hover:bg-white/[0.06]"
            >
              <Compass size={14} aria-hidden="true" />
              <span>Explore Destinations</span>
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-300 hover:text-red-200 hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
