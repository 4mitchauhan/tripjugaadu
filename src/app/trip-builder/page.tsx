'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MapPin, Trash2 } from 'lucide-react';
import { useTripCart } from '@/context/TripCartContext';
import { useLocale } from '@/context/LocaleContext';
import { formatDisplayDate } from '@/lib/tripDateUtils';
import { getRegionForCity, calculateTripPricing } from '@/lib/tripPricing';

import { TripHeader } from '@/components/trip-builder/TripHeader';
import { TripOverview } from '@/components/trip-builder/TripOverview';
import { CityTripSection } from '@/components/trip-builder/CityTripSection';
import { PriceSummary } from '@/components/trip-builder/PriceSummary';
import { EmptyTripState } from '@/components/trip-builder/EmptyTripState';
import { MobileCheckoutBar } from '@/components/trip-builder/MobileCheckoutBar';

function TripBuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formatPrice } = useLocale();
  const {
    items,
    itemCount,
    pricing,
    cityGroups,
    hasAnyDateWarning,
    canCheckout,
    viewMode,
    setViewMode,
    removeFromTrip,
    updateDates,
    updateGuests,
    clearTrip,
    reorderCities,
    sortByEarliestDate,
    applyCoupon,
    removeCoupon,
    getShareableLink,
    importSharedLink
  } = useTripCart();

  const safePricing = pricing ?? calculateTripPricing(items, cityGroups);

  // Import shared link payload once if ?shared= is present
  const importedRef = useRef(false);
  useEffect(() => {
    const shared = searchParams?.get('shared');
    if (shared && !importedRef.current) {
      importedRef.current = true;
      importSharedLink(shared);
    }
  }, [searchParams, importSharedLink]);

  const [collapsedCities, setCollapsedCities] = useState<Record<string, boolean>>({});

  const toggleCityCollapse = (destId: string) => {
    setCollapsedCities((prev) => ({ ...prev, [destId]: !prev[destId] }));
  };

  const handleJumpToCity = (destId: string) => {
    setCollapsedCities((prev) => ({ ...prev, [destId]: false }));
    const el = document.getElementById(`dest-${destId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleMoveCity = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= cityGroups.length) return;
    const ordered = cityGroups.map((g) => g.destinationId);
    const temp = ordered[index];
    ordered[index] = ordered[targetIndex];
    ordered[targetIndex] = temp;
    reorderCities(ordered);
  };

  const handleProceedToCheckout = () => {
    if (!canCheckout) return;
    router.push('/checkout');
  };

  return (
    <div className="pt-24 sm:pt-28 pb-32 lg:pb-24 min-h-dvh bg-[#010611] text-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">

        {/* 1. Header */}
        <TripHeader
          itemCount={itemCount}
          cityCount={cityGroups.length}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onSortByDate={sortByEarliestDate}
          onGetShareLink={getShareableLink}
          onClearTrip={clearTrip}
        />

        {/* 2. Empty State or Selected Trip Workspace */}
        {items.length === 0 ? (
          <EmptyTripState />
        ) : (
          <>
            {/* 3. Trip Overview Strip */}
            <TripOverview
              cityGroups={cityGroups}
              items={items}
              onJumpToCity={handleJumpToCity}
            />

            {/* 4. Asymmetric Desktop 2-Column Layout (Left ~67%, Right ~33% Sticky Summary) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: City-Grouped Selected Items OR Chronological Timeline */}
              <div className="lg:col-span-8 space-y-5">
                {viewMode === 'timeline' ? (
                  <div className="space-y-5">
                    {cityGroups.map((group) => (
                      <section
                        key={group.destinationId}
                        aria-label={`${group.destinationName} timeline`}
                        className="rounded-2xl bg-[#071B3A]/45 border border-[var(--border-color)] p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
                          <div className="flex items-center gap-2.5">
                            <MapPin size={16} className="text-[#38BDF8]" />
                            <h2 className="text-lg font-semibold text-[#F8FAFC] normal-case font-sans">
                              {group.destinationName}, {getRegionForCity(group.destinationName)}
                            </h2>
                          </div>
                          <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                            Subtotal — {formatPrice(group.subtotal)}
                          </span>
                        </div>

                        <div className="relative pl-6 space-y-3.5 border-l border-[#00AEEF]/35 ml-2">
                          {group.items.map((cartItem) => (
                            <div key={cartItem.cartItemId} className="relative">
                              <div className="absolute -left-[30px] top-3 w-3 h-3 rounded-full bg-[#00AEEF] border-2 border-[#010611]" />
                              <div className="p-4 rounded-xl bg-[#010611]/70 border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="space-y-1 min-w-0">
                                  <div className="text-xs font-medium text-[#38BDF8]">
                                    {cartItem.startDate
                                      ? formatDisplayDate(cartItem.startDate)
                                      : 'Date needed'}
                                    {cartItem.endDate
                                      ? ` → ${formatDisplayDate(cartItem.endDate)}`
                                      : ''}
                                    {cartItem.timeSlot ? ` • ${cartItem.timeSlot}` : ''}
                                  </div>
                                  <h3 className="text-base font-semibold text-[#F8FAFC] normal-case font-sans truncate">
                                    {cartItem.item.title}
                                  </h3>
                                  <p className="text-xs text-[#94A3B8]">
                                    {cartItem.guests} {cartItem.guests === 1 ? 'Guest' : 'Guests'}
                                    {cartItem.item.duration ? ` • ${cartItem.item.duration}` : ''}
                                  </p>
                                </div>

                                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                                  <span className="text-base font-bold text-[#F8FAFC] tabular-nums">
                                    {formatPrice(cartItem.calculatedPrice)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeFromTrip(cartItem.cartItemId)}
                                    className="inline-flex items-center gap-1 text-xs text-[#94A3B8] hover:text-rose-300 transition-colors"
                                  >
                                    <Trash2 size={12} />
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                ) : (
                  cityGroups.map((group, idx) => (
                    <CityTripSection
                      key={group.destinationId}
                      group={group}
                      index={idx}
                      totalCities={cityGroups.length}
                      isCollapsed={Boolean(collapsedCities[group.destinationId])}
                      onToggleCollapse={toggleCityCollapse}
                      onMoveCity={handleMoveCity}
                      formatPrice={formatPrice}
                      onUpdateDates={updateDates}
                      onUpdateGuests={updateGuests}
                      onRemoveItem={removeFromTrip}
                    />
                  ))
                )}
              </div>

              {/* Right Column: Sticky Price Summary */}
              <div className="lg:col-span-4">
                <PriceSummary
                  items={items}
                  pricing={safePricing}
                  canCheckout={canCheckout}
                  hasAnyDateWarning={hasAnyDateWarning}
                  formatPrice={formatPrice}
                  onApplyCoupon={applyCoupon}
                  onRemoveCoupon={removeCoupon}
                  onProceedToCheckout={handleProceedToCheckout}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* 5. Mobile Sticky Checkout Bar */}
      <MobileCheckoutBar
        totalPayable={safePricing.totalPayable}
        itemCount={itemCount}
        canCheckout={canCheckout}
        formatPrice={formatPrice}
        onContinue={handleProceedToCheckout}
      />
    </div>
  );
}

export default function TripBuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#010611] flex items-center justify-center text-[#F8FAFC]">
          <span className="text-sm font-medium text-[#CBD5E1]">Loading your trip...</span>
        </div>
      }
    >
      <TripBuilderContent />
    </Suspense>
  );
}
