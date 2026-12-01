'use client';

import React, { useEffect, useState, useRef } from 'react';

interface DestinationNavProps {
  activeSection?: string;
  onSelectSection?: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'adventures', label: 'Adventures' },
  { id: 'stays', label: 'Stays' },
  { id: 'places', label: 'Must Visit' },
  { id: 'gems', label: 'Hidden Gems' },
  { id: 'map', label: 'Map' },
  { id: 'timeline', label: 'Day Plan' },
];

export default function DestinationNav({
  activeSection: propActiveSection,
  onSelectSection
}: DestinationNavProps) {
  const navContainerRef = useRef<HTMLDivElement>(null);
  const [internalActive, setInternalActive] = useState('overview');

  const activeSection = propActiveSection || internalActive;

  useEffect(() => {
    if (propActiveSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInternalActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -50% 0px', threshold: 0.1 }
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [propActiveSection]);

  const handleSelect = (id: string) => {
    if (onSelectSection) {
      onSelectSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    if (!navContainerRef.current) return;
    const activeBtn = navContainerRef.current.querySelector<HTMLElement>(`[data-nav-id="${activeSection}"]`);
    if (activeBtn) {
      const container = navContainerRef.current;
      const btnLeft = activeBtn.offsetLeft;
      const btnWidth = activeBtn.offsetWidth;
      const containerWidth = container.offsetWidth;
      container.scrollTo({
        left: btnLeft - containerWidth / 2 + btnWidth / 2,
        behavior: 'smooth'
      });
    }
  }, [activeSection]);

  return (
    <nav
      aria-label="Destination sections"
      className="sticky top-20 z-30 w-full -mt-6 sm:-mt-8 mb-4 pointer-events-none"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl flex justify-center">
        <div className="pointer-events-auto rounded-full bg-[#07132B]/90 backdrop-blur-2xl border border-white/15 p-1.5 shadow-[0_15px_35px_rgba(0,0,0,0.6)] flex items-center max-w-full overflow-hidden">
          <div
            ref={navContainerRef}
            className="flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth px-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-nav-id={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.45)] font-black'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
