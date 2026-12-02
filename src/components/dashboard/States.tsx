'use client';

import React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Compass, RefreshCw } from 'lucide-react';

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
    <div className="rounded-2xl border border-white/10 bg-[#071B3A]/35 p-8 sm:p-10 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 rounded-xl bg-[#00AEEF]/10 border border-[#00AEEF]/25 text-[#38BDF8] flex items-center justify-center mb-4">
        {icon || <Compass size={20} aria-hidden="true" />}
      </div>
      <h3
        style={{ fontFamily: 'var(--font-body)' }}
        className="text-base font-semibold text-white normal-case tracking-normal"
      >
        {title}
      </h3>
      <p className="mt-1.5 text-sm text-[#94A3B8] max-w-md leading-relaxed">
        {description}
      </p>
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold tracking-wide transition-colors"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
      {ctaLabel && !ctaHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold tracking-wide transition-colors"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="hidden lg:block lg:col-span-3 h-[540px] rounded-2xl bg-[#071B3A]/40 border border-white/10" />
        <div className="lg:col-span-9 space-y-5">
          <div className="h-44 rounded-2xl bg-[#071B3A]/45 border border-white/10" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 rounded-xl bg-[#071B3A]/35 border border-white/10"
              />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-[#071B3A]/35 border border-white/10" />
        </div>
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-28 rounded-2xl bg-[#071B3A]/35 border border-white/10"
        />
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-64 rounded-2xl bg-[#071B3A]/35 border border-white/10"
        />
      ))}
    </div>
  );
}

export function LoadingState({ message }: { message?: string }) {
  return (
    <div>
      {message && <span className="sr-only">{message}</span>}
      <ProfileSkeleton />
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
      className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={19} className="text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h4 className="text-sm font-semibold text-white">{title}</h4>
          <p className="text-xs text-red-200/90 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white shrink-0 transition-colors"
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
