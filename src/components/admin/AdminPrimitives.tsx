'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const STATUS_STYLE_MAP: Record<string, string> = {
  PUBLISHED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  VERIFIED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  APPROVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  CONFIRMED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  SUCCESS: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  PAID: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  ACTIVE: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  RESOLVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  COMPLETED: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  ACCEPTED: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  CONVERTED: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  PROCESSING: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  IN_PROGRESS: 'bg-[#00AEEF]/18 text-[#38BDF8] border-[#00AEEF]/40',
  PENDING: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  PENDING_APPROVAL: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  PROVIDER_PENDING: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  PAYMENT_PENDING: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  REFUND_PENDING: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  REVIEW: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/35',
  OPEN: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/35',
  DRAFT: 'bg-white/10 text-[#CBD5E1] border-white/20',
  UNPUBLISHED: 'bg-white/10 text-[#94A3B8] border-white/20',
  INACTIVE: 'bg-white/10 text-[#94A3B8] border-white/20',
  CLOSED: 'bg-white/10 text-[#94A3B8] border-white/20',
  HIDDEN: 'bg-white/10 text-[#94A3B8] border-white/20',
  REJECTED: 'bg-red-500/15 text-red-300 border-red-400/35',
  SUSPENDED: 'bg-red-500/15 text-red-300 border-red-400/35',
  CANCELLED: 'bg-red-500/15 text-red-300 border-red-400/35',
  FAILED: 'bg-red-500/15 text-red-300 border-red-400/35',
  REPORTED: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  REFUNDED: 'bg-violet-500/20 text-violet-300 border-violet-400/35',
  ARCHIVED: 'bg-white/5 text-[#64748B] border-white/10',
};

export function AdminStatusBadge({ status }: { status: string }) {
  const key = String(status || '').toUpperCase();
  const cls = STATUS_STYLE_MAP[key] || 'bg-white/10 text-[#CBD5E1] border-white/20';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.08em] border whitespace-nowrap ${cls}`}
    >
      {key.replace(/_/g, ' ')}
    </span>
  );
}

export function AdminToastBanner({
  toast,
  onClose,
}: {
  toast: { type: 'success' | 'error' | 'info'; text: string } | null;
  onClose: () => void;
}) {
  if (!toast) return null;
  const style =
    toast.type === 'error'
      ? 'bg-red-950/95 border-red-500/50 text-red-100'
      : toast.type === 'success'
      ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100'
      : 'bg-[#071B3A]/95 border-[#00AEEF]/50 text-white';

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-md flex items-center gap-3 text-xs font-medium ${style}`}
    >
      {toast.type === 'error' ? (
        <AlertTriangle size={16} className="text-red-400 shrink-0" />
      ) : toast.type === 'success' ? (
        <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
      ) : (
        <Info size={16} className="text-[#38BDF8] shrink-0" />
      )}
      <span className="flex-1">{toast.text}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss notification" className="opacity-70 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  );
}

export function AdminSlideOver({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div
        className="w-full max-w-full sm:max-w-2xl bg-[#041024] border-l border-white/15 h-dvh flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex items-start justify-between gap-4 shrink-0 bg-[#071B3A]/60">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-lg font-bold text-white normal-case tracking-normal"
            >
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[#94A3B8] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-white/10 hover:border-white/30 text-[#CBD5E1] hover:text-white shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-[min(28rem,calc(100vw-2rem))] max-h-[90dvh] overflow-y-auto rounded-2xl border border-white/15 bg-[#041024] p-5 sm:p-6 space-y-4 shadow-2xl"
      >
        <h3
          style={{ fontFamily: 'var(--font-body)' }}
          className="text-base font-bold text-white normal-case tracking-normal"
        >
          {title}
        </h3>
        <p className="text-xs text-[#CBD5E1] leading-relaxed">{description}</p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-white hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              destructive
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminTrendChart({
  data,
}: {
  data: { label: string; revenue: number; bookings: number; registrations: number }[];
}) {
  if (!data.length) return null;
  const maxRev = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-44 pt-4">
        {data.map((point) => {
          const heightPct = Math.max(12, Math.round((point.revenue / maxRev) * 100));
          return (
            <div key={point.label} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-mono text-[#CBD5E1]">
                ₹{Math.round(point.revenue / 1000)}k
              </span>
              <div className="w-full max-w-[44px] flex-1 flex items-end">
                <div
                  style={{ height: `${heightPct}%` }}
                  className="w-full rounded-t-xl bg-gradient-to-t from-[#00AEEF]/40 to-[#38BDF8] border border-[#38BDF8]/40 transition-all duration-500"
                  title={`${point.label}: ₹${point.revenue.toLocaleString('en-IN')} (${point.bookings} bookings)`}
                />
              </div>
              <span className="text-[11px] font-semibold text-[#94A3B8]">{point.label}</span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-[11px] text-[#94A3B8] pt-2 border-t border-white/10">
        <span>Total period bookings: <strong className="text-white">{data.reduce((a, b) => a + b.bookings, 0)}</strong></span>
        <span>New travellers: <strong className="text-[#38BDF8]">{data.reduce((a, b) => a + b.registrations, 0)}</strong></span>
      </div>
    </div>
  );
}
