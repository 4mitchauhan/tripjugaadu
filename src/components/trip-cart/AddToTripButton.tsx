'use client';

import React, { useState } from 'react';
import { Plus, Check, Trash2, Sparkles } from 'lucide-react';
import { BookableItem } from '@/lib/tripCartTypes';
import { useTripCart } from '@/context/TripCartContext';

interface AddToTripButtonProps {
  item: BookableItem;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon-only';
  compact?: boolean;
  showRemoveToggle?: boolean;
}

export function AddToTripButton({
  item,
  className = '',
  variant = 'primary',
  compact = false,
  showRemoveToggle = true
}: AddToTripButtonProps) {
  const { isInTrip, addToTrip, removeByItemId, openDrawer } = useTripCart();
  const [isHovered, setIsHovered] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const itemType = item.itemType || item.type;
  const itemKeyId = item.itemId || item.id;
  const inTrip = isInTrip(itemType, itemKeyId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);

    if (inTrip) {
      if (showRemoveToggle) {
        removeByItemId(itemType, itemKeyId);
      } else {
        openDrawer();
      }
    } else {
      addToTrip(item);
    }
  };

  // Icon only variant (e.g. for card corners)
  if (variant === 'icon-only') {
    return (
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label={inTrip ? `Remove ${item.title} from trip` : `Add ${item.title} to trip`}
        title={inTrip ? 'Remove from trip' : 'Add to trip'}
        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
          inTrip
            ? isHovered && showRemoveToggle
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500 hover:text-white'
              : 'bg-emerald-500 text-black border border-emerald-400'
            : 'bg-black/70 backdrop-blur-md text-white border border-white/20 hover:bg-cyan-500 hover:text-black hover:border-cyan-400'
        } ${isAnimating ? 'scale-125' : 'scale-100'} ${className}`}
      >
        {inTrip ? (
          isHovered && showRemoveToggle ? (
            <Trash2 size={15} />
          ) : (
            <Check size={16} strokeWidth={2.5} />
          )
        ) : (
          <Plus size={16} strokeWidth={2.5} />
        )}
      </button>
    );
  }

  // Full button
  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`rounded-xl font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 shadow-md ${
        compact ? 'py-1.5 px-3 text-[11px]' : 'py-2.5 px-4 text-xs'
      } ${
        inTrip
          ? isHovered && showRemoveToggle
            ? 'bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500 hover:text-white'
            : 'bg-emerald-500/15 border border-emerald-400/50 text-emerald-300'
          : variant === 'secondary'
          ? 'bg-white/10 border border-white/20 text-white hover:bg-cyan-500 hover:text-black hover:border-cyan-400'
          : 'bg-cyan-500 hover:bg-cyan-400 text-black active:scale-95 shadow-cyan-500/20'
      } ${isAnimating ? 'scale-105' : 'scale-100'} ${className}`}
    >
      {inTrip ? (
        isHovered && showRemoveToggle ? (
          <>
            <Trash2 size={13} />
            <span>Remove</span>
          </>
        ) : (
          <>
            <Check size={13} strokeWidth={3} className="text-emerald-400" />
            <span>Added to Trip</span>
          </>
        )
      ) : (
        <>
          <Plus size={13} strokeWidth={2.5} />
          <span>Add to trip</span>
        </>
      )}
    </button>
  );
}
