'use client';

import React from 'react';
import Link from 'next/link';
import {
  Bell,
  Calendar,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { NotificationEntry, NotificationKind } from '@/lib/auth/types';

const KIND_ICON_MAP: Record<NotificationKind, React.ComponentType<{ size?: number; className?: string }>> = {
  booking_confirmed: CheckCircle2,
  booking_pending: Calendar,
  booking_cancelled: XCircle,
  payment_success: CreditCard,
  payment_failed: XCircle,
  trip_reminder: Calendar,
  provider_response: MessageSquare,
  new_offer: Sparkles,
  system: Bell,
};

const KIND_COLOR_MAP: Record<NotificationKind, string> = {
  booking_confirmed: 'text-emerald-400 bg-emerald-500/15 border-emerald-400/30',
  booking_pending: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
  booking_cancelled: 'text-red-300 bg-red-500/15 border-red-400/30',
  payment_success: 'text-[#38BDF8] bg-[#00AEEF]/15 border-[#00AEEF]/35',
  payment_failed: 'text-red-300 bg-red-500/15 border-red-400/30',
  trip_reminder: 'text-[#38BDF8] bg-[#00AEEF]/15 border-[#00AEEF]/35',
  provider_response: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/30',
  new_offer: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
  system: 'text-[#CBD5E1] bg-white/8 border-white/15',
};

interface NotificationItemProps {
  notification: NotificationEntry;
  onMarkRead: (id: string) => void;
}

export function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const IconComp = KIND_ICON_MAP[notification.kind] || Bell;
  const badgeColor = KIND_COLOR_MAP[notification.kind];

  const inner = (
    <div
      onClick={() => onMarkRead(notification.id)}
      className={`rounded-2xl border p-4 sm:p-5 flex items-start justify-between gap-4 transition-all cursor-pointer ${
        notification.read
          ? 'bg-[#071B3A]/30 border-white/8 opacity-80 hover:opacity-100'
          : 'bg-[#071B3A]/65 border-[#00AEEF]/35 hover:border-[#00AEEF]/60'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${badgeColor}`}
        >
          <IconComp size={17} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-sm font-semibold text-white normal-case tracking-normal"
            >
              {notification.title}
            </h3>
            {!notification.read && (
              <span
                className="w-2 h-2 rounded-full bg-[#00AEEF] shrink-0"
                aria-label="Unread notification"
              />
            )}
          </div>
          <p className="mt-1 text-xs text-[#CBD5E1] leading-relaxed">
            {notification.message}
          </p>
          <span className="mt-2 block text-[11px] text-[#94A3B8]">
            {new Date(notification.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>

      {notification.href && (
        <span className="text-xs font-semibold text-[#38BDF8] shrink-0">View →</span>
      )}
    </div>
  );

  if (notification.href) {
    return <Link href={notification.href}>{inner}</Link>;
  }
  return inner;
}
