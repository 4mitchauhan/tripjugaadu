'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, ShieldCheck, Ticket, ArrowRight } from 'lucide-react';

interface AuthLayoutProps {
  badge?: string;
  title: string;
  subtitle: string;
  image?: string;
  quote?: string;
  locationCaption?: string;
  children: React.ReactNode;
}

export function AuthLayout({
  badge = 'TripJugaadu Traveller Access',
  title,
  subtitle,
  image = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
  quote = 'One unified account for multi-city itineraries, verified stays, and instant adventure vouchers across India.',
  locationCaption = 'Garhwal Himalaya • Uttarakhand',
  children,
}: AuthLayoutProps) {
  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 min-h-screen flex items-center justify-center bg-[#010611]">
      <div className="w-full max-w-5xl rounded-3xl overflow-hidden border border-white/12 bg-[#071B3A]/45 shadow-[0_24px_60px_rgba(0,0,0,0.65)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Travel Panel */}
        <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between p-8 xl:p-10 overflow-hidden bg-[#040E21]">
          <img
            src={image}
            alt={locationCaption}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#010611]/75 via-[#010611]/45 to-[#010611]/95"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#38BDF8]"
            >
              <Compass size={15} aria-hidden="true" />
              <span>TRIPJUGAADU</span>
            </Link>

            <div className="mt-8">
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
                {badge}
              </span>
              <h1
                style={{ fontFamily: 'var(--font-display)' }}
                className="mt-4 text-4xl xl:text-5xl tracking-wide text-white leading-[0.95]"
              >
                {title}
              </h1>
              <p className="mt-3 text-sm text-[#CBD5E1] leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            <ul className="space-y-2.5 text-xs text-[#E2E8F0]">
              <li className="flex items-center gap-2.5">
                <Ticket size={15} className="text-[#00AEEF] shrink-0" aria-hidden="true" />
                <span>Access digital vouchers &amp; QR tickets offline</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck size={15} className="text-[#14B8A6] shrink-0" aria-hidden="true" />
                <span>HTTP-only encrypted session protection</span>
              </li>
            </ul>

            <div className="pt-4 border-t border-white/15">
              <p className="text-xs text-[#CBD5E1]/90 italic leading-relaxed">
                “{quote}”
              </p>
              <span className="mt-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#94A3B8]">
                {locationCaption}
              </span>
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <section className="lg:col-span-7 p-6 sm:p-8 xl:p-10 flex flex-col justify-between bg-[#030C1E]/90">
          {/* Compact mobile header (desktop shows inside left panel) */}
          <div className="lg:hidden mb-6">
            <span className="inline-block px-2.5 py-1 rounded-full bg-[#00AEEF]/12 border border-[#00AEEF]/30 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
              {badge}
            </span>
            <h1
              style={{ fontFamily: 'var(--font-display)' }}
              className="mt-3 text-3xl sm:text-4xl tracking-wide text-white leading-none"
            >
              {title}
            </h1>
            <p className="mt-2 text-sm text-[#94A3B8]">{subtitle}</p>
          </div>

          <div className="flex-1">{children}</div>

          {/* Separation of Traveller & Operator onboarding */}
          <div className="mt-8 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
            <span>Host a stay or adventure experience?</span>
            <Link
              href="/provider/register"
              className="inline-flex items-center gap-1 font-semibold text-[#38BDF8] hover:text-white transition-colors"
            >
              <span>Partner onboarding</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
