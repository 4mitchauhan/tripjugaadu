'use client';

import React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Compass, Loader2, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-8 sm:p-12 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-[#00AEEF]/12 border border-[#00AEEF]/30 text-[#38BDF8] flex items-center justify-center mb-4">
        {icon || <Compass size={22} aria-hidden="true" />}
      </div>
      <h3
        style={{ fontFamily: 'var(--font-body)' }}
        className="text-lg font-semibold text-white normal-case tracking-normal"
      >
        {title}
      </h3>
      <p className="mt-1.5 text-sm text-[#94A3B8] max-w-md">{description}</p>
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold uppercase tracking-[0.08em] transition-all"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
      {ctaLabel && !ctaHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold uppercase tracking-[0.08em] transition-all"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function LoadingState({ message = 'Loading your travel workspace...' }: { message?: string }) {
  return (
    <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-[#94A3B8]">
      <Loader2 size={26} className="animate-spin text-[#00AEEF]" aria-hidden="true" />
      <span className="text-sm">{message}</span>
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={20} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h4 className="text-sm font-semibold text-white">{title}</h4>
          <p className="text-xs text-red-200 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white shrink-0"
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
