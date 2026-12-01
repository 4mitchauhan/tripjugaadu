'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Clock, ChevronDown, Check, AlertCircle } from 'lucide-react';
import { formatDisplayDate, getLocalTodayDate, addDaysToDate } from '@/lib/tripDateUtils';

interface RangePickerProps {
  startDate?: string;
  endDate?: string;
  nights?: number;
  availableDates?: string[];
  onChange: (startDate: string, endDate: string) => void;
}

export function TripDateRangePicker({
  startDate,
  endDate,
  nights = 1,
  availableDates = [],
  onChange
}: RangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const today = getLocalTodayDate();

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const minAllowed = availableDates.length > 0 ? availableDates[0] : today;
  const maxAllowed =
    availableDates.length > 0 ? availableDates[availableDates.length - 1] : undefined;

  const isDateAvailable = (dateStr: string) => {
    if (dateStr < today) return false;
    if (availableDates.length > 0 && !availableDates.includes(dateStr)) return false;
    return true;
  };

  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStart = e.target.value;
    if (!newStart) return;
    if (!isDateAvailable(newStart)) {
      setErrorMsg('Selected check-in date is unavailable.');
      return;
    }
    setErrorMsg(null);
    const newEnd = !endDate || endDate <= newStart ? addDaysToDate(newStart, 1) : endDate;
    onChange(newStart, newEnd);
  };

  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEnd = e.target.value;
    if (!newEnd) return;
    if (!startDate) {
      const candidateStart = addDaysToDate(newEnd, -1);
      const safeStart = candidateStart >= today ? candidateStart : today;
      if (newEnd > safeStart) {
        setErrorMsg(null);
        onChange(safeStart, newEnd);
      } else {
        setErrorMsg('Check-out must be after today.');
      }
      return;
    }
    if (newEnd <= startDate) {
      setErrorMsg('Check-out must be after check-in.');
      return;
    }
    setErrorMsg(null);
    onChange(startDate, newEnd);
  };

  const hasDates = Boolean(startDate && endDate);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all text-left min-h-[42px] ${
          hasDates
            ? 'bg-cyan-500/15 border-cyan-500/35 text-white hover:border-cyan-400'
            : 'bg-amber-500/15 border-amber-400/45 text-amber-200 hover:border-amber-300'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <Calendar size={14} className={hasDates ? 'text-cyan-400 shrink-0' : 'text-amber-300 shrink-0'} />
          <span className="font-mono font-semibold truncate">
            {hasDates
              ? `${formatDisplayDate(startDate)} → ${formatDisplayDate(endDate)} (${nights}N)`
              : 'Choose check-in & check-out'}
          </span>
        </div>
        <ChevronDown size={14} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="mt-2 p-3.5 rounded-2xl bg-[#07132B] border border-cyan-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.85)] space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-cyan-300 border-b border-white/10 pb-2">
            <span>Select Stay Dates</span>
            <span className="text-white/50 lowercase">{nights} {nights === 1 ? 'night' : 'nights'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] text-white/60 uppercase font-semibold mb-1">
                Check-in
              </label>
              <input
                type="date"
                min={minAllowed > today ? minAllowed : today}
                max={maxAllowed}
                value={startDate || ''}
                onChange={handleStartChange}
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-white/60 uppercase font-semibold mb-1">
                Check-out
              </label>
              <input
                type="date"
                min={startDate ? addDaysToDate(startDate, 1) : addDaysToDate(today, 1)}
                value={endDate || ''}
                onChange={handleEndChange}
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-[11px] text-amber-300 flex items-center gap-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold uppercase tracking-wider transition-all"
          >
            Apply Dates
          </button>
        </div>
      )}
    </div>
  );
}

interface SinglePickerProps {
  date?: string;
  timeSlot?: string;
  timeSlots?: string[];
  availableDates?: string[];
  onDateChange: (date: string) => void;
  onSlotChange?: (slot: string) => void;
}

export function TripSingleDatePicker({
  date,
  timeSlot,
  timeSlots = ['09:00 AM', '11:30 AM', '02:30 PM', '04:30 PM'],
  availableDates = [],
  onDateChange,
  onSlotChange
}: SinglePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const today = getLocalTodayDate();
  const hasDate = Boolean(date);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const minAllowed = availableDates.length > 0 && availableDates[0] > today ? availableDates[0] : today;
  const maxAllowed =
    availableDates.length > 0 ? availableDates[availableDates.length - 1] : undefined;

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    if (val < today || (availableDates.length > 0 && !availableDates.includes(val))) {
      setErrorMsg('Selected date is unavailable for this activity.');
      return;
    }
    setErrorMsg(null);
    onDateChange(val);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all text-left min-h-[42px] ${
          hasDate
            ? 'bg-cyan-500/15 border-cyan-500/35 text-white hover:border-cyan-400'
            : 'bg-amber-500/15 border-amber-400/45 text-amber-200 hover:border-amber-300'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <Calendar size={14} className={hasDate ? 'text-cyan-400 shrink-0' : 'text-amber-300 shrink-0'} />
          <span className="font-mono font-semibold truncate">
            {hasDate
              ? `${formatDisplayDate(date)}${timeSlot ? ` · ${timeSlot}` : ''}`
              : 'Choose activity date'}
          </span>
        </div>
        <ChevronDown size={14} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="mt-2 p-3.5 rounded-2xl bg-[#07132B] border border-cyan-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.85)] space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-cyan-300 border-b border-white/10 pb-2">
            <span>Select Date & Slot</span>
            {hasDate && <Check size={13} className="text-emerald-400" />}
          </div>

          <div>
            <label className="block text-[10px] text-white/60 uppercase font-semibold mb-1">
              Activity Date
            </label>
            <input
              type="date"
              min={minAllowed}
              max={maxAllowed}
              value={date || ''}
              onChange={handleDateChange}
              className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none [color-scheme:dark]"
            />
          </div>

          {errorMsg && (
            <p className="text-[11px] text-amber-300 flex items-center gap-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}

          {timeSlots.length > 0 && onSlotChange && (
            <div>
              <label className="block text-[10px] text-white/60 uppercase font-semibold mb-1.5 flex items-center gap-1">
                <Clock size={11} className="text-cyan-400" />
                <span>Preferred Time Slot</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {timeSlots.map((slot) => {
                  const isSelected = timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onSlotChange(slot)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-mono border text-center transition-all ${
                        isSelected
                          ? 'bg-cyan-500 text-black font-bold border-cyan-400 shadow-sm'
                          : 'bg-white/5 text-white/80 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold uppercase tracking-wider transition-all"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}
