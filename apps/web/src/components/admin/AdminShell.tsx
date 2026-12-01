'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BadgePercent,
  BarChart3,
  BedDouble,
  Bell,
  Building2,
  CalendarCheck,
  ChevronRight,
  Compass,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Mountain,
  Package,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Star,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AdminResource, hasAdminPermission } from '@/lib/admin/permissions';

interface AdminNavGroup {
  group: string;
  items: {
    href: string;
    label: string;
    resource: AdminResource;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[];
}

const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    group: 'Core Operations',
    items: [
      { href: '/admin', label: 'Dashboard', resource: 'overview', icon: LayoutDashboard },
      { href: '/admin/bookings', label: 'Bookings', resource: 'bookings', icon: CalendarCheck },
      { href: '/admin/enquiries', label: 'Enquiries', resource: 'enquiries', icon: MessageSquare },
      { href: '/admin/customers', label: 'Customers', resource: 'customers', icon: Users },
      { href: '/admin/providers', label: 'Providers', resource: 'providers', icon: Building2 },
    ],
  },
  {
    group: 'Marketplace Catalog',
    items: [
      { href: '/admin/destinations', label: 'Destinations', resource: 'destinations', icon: MapPin },
      { href: '/admin/activities', label: 'Activities', resource: 'activities', icon: Mountain },
      { href: '/admin/hotels', label: 'Hotels & Stays', resource: 'hotels', icon: BedDouble },
      { href: '/admin/packages', label: 'Trip Packages', resource: 'packages', icon: Package },
      { href: '/admin/trip-builder', label: 'Trip Builder', resource: 'trip-builder', icon: Compass },
      { href: '/admin/reviews', label: 'Reviews', resource: 'reviews', icon: Star },
    ],
  },
  {
    group: 'Revenue & Settlements',
    items: [
      { href: '/admin/coupons', label: 'Coupons & Offers', resource: 'coupons', icon: BadgePercent },
      { href: '/admin/payments', label: 'Payments & Fees', resource: 'payments', icon: CreditCard },
      { href: '/admin/payouts', label: 'Provider Payouts', resource: 'payouts', icon: Wallet },
    ],
  },
  {
    group: 'Content & Support',
    items: [
      { href: '/admin/cms', label: 'Content / CMS', resource: 'cms', icon: FileText },
      { href: '/admin/media', label: 'Media Library', resource: 'media', icon: ImageIcon },
      { href: '/admin/support', label: 'Support Tickets', resource: 'support', icon: HelpCircle },
      { href: '/admin/notifications', label: 'Notifications', resource: 'notifications', icon: Bell },
    ],
  },
  {
    group: 'Intelligence & Governance',
    items: [
      { href: '/admin/analytics', label: 'Analytics', resource: 'analytics', icon: BarChart3 },
      { href: '/admin/users', label: 'Admin Users & RBAC', resource: 'admin-users', icon: FolderKanban },
      { href: '/admin/audit-logs', label: 'Audit Logs', resource: 'audit-logs', icon: Activity },
      { href: '/admin/settings', label: 'System Settings', resource: 'settings', icon: Settings },
    ],
  },
];

interface AdminShellProps {
  title: string;
  subtitle?: string;
  resource: AdminResource;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({
  title,
  subtitle,
  resource,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#010611] flex items-center justify-center text-sm text-[#94A3B8]">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || user.role !== 'ADMIN' || !user.adminRole) {
    return (
      <div className="min-h-screen bg-[#010611] px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#041024] p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[#38BDF8] flex items-center justify-center mx-auto">
            <Lock size={22} />
          </div>
          <h1
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-xl font-bold text-white normal-case tracking-normal"
          >
            TripJugaadu Admin Control Center
          </h1>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Authorized staff role required (`SUPER_ADMIN`, `OPERATIONS_ADMIN`, `CONTENT_ADMIN`, `FINANCE_ADMIN`, or `SUPPORT_ADMIN`).
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href={`/admin/login?redirect=${encodeURIComponent(pathname || '/admin')}`}
              className="px-6 py-3 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold uppercase tracking-wider"
            >
              Sign In as Admin
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl border border-white/15 text-xs font-semibold text-white hover:bg-white/5"
            >
              Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const canViewModule = hasAdminPermission(user, 'VIEW', resource);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    router.push(`/admin/bookings?q=${encodeURIComponent(q)}`);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#00AEEF]" />
          <span className="text-sm font-bold tracking-[0.14em] uppercase text-white">
            TJ <span className="text-[#38BDF8]">ADMIN OS</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1 text-[#94A3B8] hover:text-white"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_NAV_GROUPS.map((group) => {
          const permittedItems = group.items.filter((item) =>
            hasAdminPermission(user, 'VIEW', item.resource)
          );
          if (permittedItems.length === 0) return null;

          return (
            <div key={group.group}>
              <span className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B] block mb-1.5">
                {group.group}
              </span>
              <div className="space-y-0.5">
                {permittedItems.map((item) => {
                  const IconComp = item.icon;
                  const active =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname?.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        active
                          ? 'bg-[#00AEEF]/18 border border-[#00AEEF]/40 text-white font-semibold'
                          : 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.05] border border-transparent'
                      }`}
                    >
                      <IconComp
                        size={15}
                        className={active ? 'text-[#38BDF8]' : 'text-[#94A3B8]'}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10 space-y-2.5 bg-[#020917]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
            <span className="text-[10px] font-mono text-[#38BDF8] block truncate">
              {user.adminRole}
            </span>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/admin/login');
            }}
            title="Sign out"
            aria-label="Sign out of Admin"
            className="p-2 rounded-xl border border-white/12 hover:border-red-400/50 text-[#94A3B8] hover:text-red-300"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#010611] text-[#F8FAFC] flex pt-16 pb-[env(safe-area-inset-bottom)]">
      {/* Persistent MacBook / Desktop Sidebar */}
      <aside className="hidden lg:block w-60 xl:w-64 shrink-0 border-r border-white/10 bg-[#030C1E] sticky top-16 h-[calc(100dvh-4rem)]">
        {SidebarContent}
      </aside>

      {/* Mobile & Tablet Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[82vw] max-w-72 bg-[#030C1E] border-r border-white/15 h-full flex flex-col">
            <form
              onSubmit={(e) => {
                handleGlobalSearch(e);
                setMobileNavOpen(false);
              }}
              className="p-3 border-b border-white/10 sm:hidden"
            >
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search bookings, guests..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white"
                />
              </div>
            </form>
            <div className="flex-1 min-h-0 overflow-hidden">{SidebarContent}</div>
          </div>
          <div
            className="flex-1 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Operational Header */}
        <header className="px-4 sm:px-8 py-3.5 border-b border-white/10 bg-[#030C1E]/85 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 sticky top-16 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-white/15 text-white"
              aria-label="Open admin menu"
            >
              <Menu size={16} />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
              <Link href="/admin" className="hover:text-white font-medium">
                Admin
              </Link>
              <ChevronRight size={13} />
              <span className="text-white font-semibold truncate">{title}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <form onSubmit={handleGlobalSearch} className="relative hidden sm:block">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search booking ref, guest..."
                className="pl-8 pr-3 py-1.5 w-52 rounded-full bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-xs text-white placeholder-[#94A3B8] outline-none"
              />
            </form>

            {hasAdminPermission(user, 'CREATE', 'destinations') && (
              <Link
                href="/admin/packages?new=1"
                className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#00AEEF]/15 border border-[#00AEEF]/40 text-[11px] font-semibold text-[#38BDF8] hover:bg-[#00AEEF]/25"
              >
                <Plus size={12} />
                <span>Quick Add</span>
              </Link>
            )}

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-[11px] font-semibold text-[#CBD5E1] hover:text-white"
            >
              <span>Live Site</span>
              <ExternalLink size={11} />
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <div className="p-4 sm:p-8 flex-1 space-y-6 max-w-[1440px] w-full mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-2xl sm:text-3xl font-bold text-white normal-case tracking-tight"
              >
                {title}
              </h1>
              {subtitle && <p className="mt-1 text-sm text-[#94A3B8]">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>

          {!canViewModule ? (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 flex items-start gap-3">
              <ShieldAlert size={20} className="text-amber-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-white">Restricted Module Access (403)</h2>
                <p className="mt-1 text-xs text-amber-100">
                  Your current role (<code className="font-mono">{user.adminRole}</code>) does not have permission to view{' '}
                  <strong className="text-white">{resource}</strong>. Contact a Super Admin to adjust RBAC permissions.
                </p>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
