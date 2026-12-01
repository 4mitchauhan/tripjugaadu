'use client';

import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { NotificationItem } from '@/components/dashboard/NotificationItem';
import { EmptyState } from '@/components/dashboard/States';

export default function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAccountData();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items =
    filter === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <DashboardShell
      title="Notification Center"
      subtitle="Booking confirmations, payment receipts, operator replies, and departure alerts."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filter === 'all'
                ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                : 'bg-[#071B3A]/45 border-white/12 text-[#94A3B8] hover:text-white'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filter === 'unread'
                ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                : 'bg-[#071B3A]/45 border-white/12 text-[#94A3B8] hover:text-white'
            }`}
          >
            Unread ({unreadNotificationsCount})
          </button>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 hover:border-[#00AEEF]/45 text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors"
          >
            <CheckCheck size={14} aria-hidden="true" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((notif) => (
            <NotificationItem
              key={notif.id}
              notification={notif}
              onMarkRead={markNotificationRead}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Bell size={22} />}
          title="You're all caught up"
          description="No unread notifications right now. Booking updates and trip reminders will appear here."
          ctaLabel="Explore Destinations"
          ctaHref="/explore"
        />
      )}
    </DashboardShell>
  );
}
