'use client';

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  EditorialRailCard,
  EditorialRailCardItem,
} from './EditorialRailCard';

export interface MovingCardRailHandle {
  stepPrev: () => void;
  stepNext: () => void;
}

interface MovingCardRailProps {
  items: EditorialRailCardItem[];
  ariaLabel: string;
  loopDurationSeconds?: number;
}

const CARD_STEP_PX = 368; // 348px desktop card + 20px gap

export const MovingCardRail = forwardRef<MovingCardRailHandle, MovingCardRailProps>(
  function MovingCardRail(
    { items, ariaLabel, loopDurationSeconds = 38 },
    ref
  ) {
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const touchScrollRef = useRef<HTMLDivElement | null>(null);

    const [useTouchScroll, setUseTouchScroll] = useState(false);

    // Animation refs keep continuous movement at 60 FPS with zero React re-renders
    const offsetRef = useRef(0);
    const singleSetWidthRef = useRef(0);
    const nudgeRemainingRef = useRef(0);
    const isHoveredRef = useRef(false);
    const isFocusedRef = useRef(false);
    const isInViewRef = useRef(true);
    const isDraggingRef = useRef(false);
    const activePointerIdRef = useRef<number | null>(null);
    const dragStartXRef = useRef(0);
    const dragStartOffsetRef = useRef(0);
    const suppressClickRef = useRef(false);
    const initializedOffsetRef = useRef(false);

    // Prioritize native touch scroll-snap on mobile/coarse pointers & disable autoplay for reduced motion
    useEffect(() => {
      const updateMode = () => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const coarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
        const narrowScreen = window.innerWidth < 768;
        setUseTouchScroll(reducedMotion || coarsePointer || narrowScreen);
      };

      updateMode();
      window.addEventListener('resize', updateMode, { passive: true });
      const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      motionMq.addEventListener('change', updateMode);

      return () => {
        window.removeEventListener('resize', updateMode);
        motionMq.removeEventListener('change', updateMode);
      };
    }, []);

    const measureCycleWidth = useCallback(() => {
      const track = trackRef.current;
      if (!track || items.length === 0) return;
      const children = track.children;
      if (children.length > items.length) {
        const first = children[0] as HTMLElement;
        const secondSetFirst = children[items.length] as HTMLElement;
        singleSetWidthRef.current = secondSetFirst.offsetLeft - first.offsetLeft;
      } else {
        singleSetWidthRef.current = track.scrollWidth / 2;
      }
    }, [items.length]);

    const applyWrappedTransform = useCallback(() => {
      const track = trackRef.current;
      const cycleWidth = singleSetWidthRef.current;
      if (!track || cycleWidth <= 0) return;

      let next = offsetRef.current % cycleWidth;
      if (next < 0) next += cycleWidth;
      offsetRef.current = next;
      track.style.transform = `translate3d(${-next}px, 0, 0)`;
    }, []);

    // Pause animation loop automatically while section is off-screen
    useEffect(() => {
      const viewport = viewportRef.current;
      if (!viewport || useTouchScroll) return;

      const observer = new IntersectionObserver(
        (entries) => {
          isInViewRef.current = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      observer.observe(viewport);
      return () => observer.disconnect();
    }, [useTouchScroll]);

    // Continuous 60 FPS GPU horizontal movement on desktop
    useEffect(() => {
      if (useTouchScroll || items.length === 0) return;

      measureCycleWidth();

      const cycleOnMount = singleSetWidthRef.current;
      if (cycleOnMount > 0 && !initializedOffsetRef.current) {
        initializedOffsetRef.current = true;
        const containerLeft = Math.max(24, (window.innerWidth - 1400) / 2 + 32);
        offsetRef.current = cycleOnMount - containerLeft;
        applyWrappedTransform();
      }

      const resizeObserver = new ResizeObserver(() => measureCycleWidth());
      if (trackRef.current) resizeObserver.observe(trackRef.current);

      let rafId = 0;
      let lastTime = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(now - lastTime, 50) / 1000;
        lastTime = now;

        const cycleWidth = singleSetWidthRef.current;
        if (cycleWidth > 0 && isInViewRef.current) {
          const paused =
            isHoveredRef.current || isFocusedRef.current || isDraggingRef.current;

          if (Math.abs(nudgeRemainingRef.current) > 0.4) {
            const step = nudgeRemainingRef.current * Math.min(1, dt * 11);
            offsetRef.current += step;
            nudgeRemainingRef.current -= step;
            applyWrappedTransform();
          } else if (nudgeRemainingRef.current !== 0) {
            offsetRef.current += nudgeRemainingRef.current;
            nudgeRemainingRef.current = 0;
            applyWrappedTransform();
          } else if (!paused) {
            const pxPerSecond = cycleWidth / loopDurationSeconds;
            offsetRef.current += pxPerSecond * dt;
            applyWrappedTransform();
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
      };
    }, [
      useTouchScroll,
      items.length,
      loopDurationSeconds,
      measureCycleWidth,
      applyWrappedTransform,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        stepPrev: () => {
          if (useTouchScroll) {
            const el = touchScrollRef.current;
            if (el) {
              const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              el.scrollBy({ left: -308, behavior: reducedMotion ? 'auto' : 'smooth' });
            }
            return;
          }
          nudgeRemainingRef.current -= CARD_STEP_PX;
        },
        stepNext: () => {
          if (useTouchScroll) {
            const el = touchScrollRef.current;
            if (el) {
              const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              el.scrollBy({ left: 308, behavior: reducedMotion ? 'auto' : 'smooth' });
            }
            return;
          }
          nudgeRemainingRef.current += CARD_STEP_PX;
        },
      }),
      [useTouchScroll]
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (useTouchScroll || e.button !== 0) return;
      isDraggingRef.current = true;
      activePointerIdRef.current = e.pointerId;
      suppressClickRef.current = false;
      nudgeRemainingRef.current = 0;
      dragStartXRef.current = e.clientX;
      dragStartOffsetRef.current = offsetRef.current;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current || useTouchScroll) return;
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 6) {
        suppressClickRef.current = true;
        if (
          activePointerIdRef.current !== null &&
          !e.currentTarget.hasPointerCapture(activePointerIdRef.current)
        ) {
          e.currentTarget.setPointerCapture(activePointerIdRef.current);
        }
      }
      offsetRef.current = dragStartOffsetRef.current - dx;
      applyWrappedTransform();
    };

    const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      activePointerIdRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      if (suppressClickRef.current) {
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
      }
    };

    if (useTouchScroll) {
      return (
        <div
          ref={touchScrollRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-pl-4 sm:scroll-pl-6 px-4 sm:px-6 pb-3 pt-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: 'touch' }}
          role="region"
          aria-label={ariaLabel}
        >
          {items.map((item) => (
            <EditorialRailCard key={item.id} item={item} isSnapItem />
          ))}
        </div>
      );
    }

    const duplicatedItems = [...items, ...items];

    return (
      <div
        ref={viewportRef}
        className="relative w-full overflow-hidden py-2 cursor-grab active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_2.5%,black_97.5%,transparent)]"
        role="region"
        aria-label={ariaLabel}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onFocusCapture={() => {
          isFocusedRef.current = true;
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            isFocusedRef.current = false;
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div
          ref={trackRef}
          className="flex items-stretch gap-5 w-max will-change-transform"
        >
          {duplicatedItems.map((item, idx) => (
            <EditorialRailCard
              key={`${item.id}-${idx}`}
              item={item}
              suppressClickRef={suppressClickRef}
            />
          ))}
        </div>
      </div>
    );
  }
);
