'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function PageEffects() {
  const pathname = usePathname();

  useEffect(() => {
    // Scroll reveals for sections, headers, and readiness cards
    const observeReveals = () => {
      const reveals = document.querySelectorAll('.reveal');
      if (reveals.length === 0) return;

      // Ensure all section headers are immediately visible so titles never disappear
      reveals.forEach((el) => {
        if (el.classList.contains('section__header') || el.closest('.section__header')) {
          el.classList.add('reveal--visible');
        }
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('reveal--visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
      );

      reveals.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) {
          el.classList.add('reveal--visible');
        } else {
          observer.observe(el);
        }
      });
    };

    observeReveals();
    const timer = setTimeout(observeReveals, 100);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
