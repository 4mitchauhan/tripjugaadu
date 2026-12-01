'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Mail, Phone, RotateCcw } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminConfirmDialog,
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import {
  bulkPatchEntitiesApi,
  listEntitiesApi,
  patchEntityApi,
} from '@/lib/admin/adminClientApi';
import { AdminBooking, BookingLifecycleStatus } from '@/lib/admin/types';

const ALL_STATUSES: BookingLifecycleStatus[] = [
  'ENQUIRY',
  'PROVIDER_PENDING',
  'ACCEPTED',
  'PAYMENT_PENDING',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
  'REFUND_PENDING',
  'REFUNDED',
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [selected, setSelected] = useState<AdminBooking | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [refundTarget, setRefundTarget] = useState<AdminBooking | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadBookings = useCallback(async () => {
    const res = await listEntitiesApi<AdminBooking[]>('bookings');
    if (res.ok && res.data) setBookings(res.data);
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleStatusChange = async (
    booking: AdminBooking,
    nextStatus: BookingLifecycleStatus,
    extra?: Record<string, unknown>
  ) => {
    const res = await patchEntityApi<AdminBooking>('bookings', {
      id: booking.id,
      bookingStatus: nextStatus,
      ...(extra || {}),
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Status update denied by RBAC.' });
      return;
    }
    setToast({
      type: 'success',
      text: `${booking.bookingRef} moved to ${nextStatus}.`,
    });
    if (res.data) setSelected(res.data);
    loadBookings();
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    const res = await patchEntityApi<AdminBooking>('bookings', {
      id: selected.id,
      internalNotes: noteDraft,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Failed to save internal note.' });
      return;
    }
    setToast({ type: 'success', text: 'Internal note saved to booking timeline.' });
    if (res.data) setSelected(res.data);
    loadBookings();
  };

  const columns: AdminColumn<AdminBooking>[] = [
    {
      key: 'ref',
      label: 'Booking ID',
      sortValue: (b) => b.bookingRef,
      render: (b) => (
        <div>
          <span className="font-mono font-bold text-[#38BDF8] block">{b.bookingRef}</span>
          <span className="text-[10px] text-[#94A3B8]">{b.serviceType}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      sortValue: (b) => b.customerName,
      render: (b) => (
        <div>
          <span className="font-semibold text-white block">{b.customerName}</span>
          <span className="text-[11px] text-[#94A3B8]">{b.customerPhone}</span>
        </div>
      ),
    },
    {
      key: 'service',
      label: 'Service & Destination',
      sortValue: (b) => b.destination,
      render: (b) => (
        <div className="max-w-[230px]">
          <span className="text-white font-medium block truncate">{b.serviceTitle}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {b.destination} • {b.providerName}
          </span>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      sortValue: (b) => b.date,
      render: (b) => (
        <div>
          <span className="text-white">{b.date}</span>
          <span className="text-[11px] text-[#94A3B8] block">{b.quantity} guests</span>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      sortValue: (b) => b.totalAmount,
      render: (b) => (
        <div>
          <span className="font-bold text-white tabular-nums">
            ₹{b.totalAmount.toLocaleString('en-IN')}
          </span>
          <span className="block text-[10px] text-[#94A3B8]">Pay: {b.paymentStatus}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortValue: (b) => b.bookingStatus,
      render: (b) => <AdminStatusBadge status={b.bookingStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (b) => (
        <button
          type="button"
          onClick={() => {
            setSelected(b);
            setNoteDraft(b.internalNotes || '');
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00AEEF]/15 border border-[#00AEEF]/35 text-[#38BDF8] hover:bg-[#00AEEF]/25 font-semibold"
        >
          <Eye size={13} />
          <span>Inspect</span>
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Booking Management"
      subtitle="Full booking lifecycle control, fee/tax breakdowns, timelines, and refund processing."
      resource="bookings"
    >
      <AdminDataTable
        rows={bookings}
        columns={columns}
        searchPlaceholder="Search booking ID, customer, destination..."
        statusOptions={['PROVIDER_PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REFUNDED']}
        getStatus={(b) => b.bookingStatus}
        exportFilename="tripjugaadu-bookings.csv"
        bulkActions={[
          {
            label: 'Mark Confirmed',
            onApply: async (ids) => {
              const res = await bulkPatchEntitiesApi('bookings', ids, { bookingStatus: 'CONFIRMED' });
              setToast({ type: res.ok ? 'success' : 'error', text: res.message || `Updated ${ids.length} bookings.` });
              loadBookings();
            },
          },
          {
            label: 'Cancel Selected',
            destructive: true,
            onApply: async (ids) => {
              const res = await bulkPatchEntitiesApi('bookings', ids, { bookingStatus: 'CANCELLED' });
              setToast({ type: res.ok ? 'success' : 'error', text: res.message || `Cancelled ${ids.length} bookings.` });
              loadBookings();
            },
          },
        ]}
      />

      {/* Inspector Drawer */}
      <AdminSlideOver
        open={Boolean(selected)}
        title={selected ? `Booking ${selected.bookingRef}` : ''}
        subtitle={selected ? `${selected.serviceTitle} • ${selected.destination}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-6 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AdminStatusBadge status={selected.bookingStatus} />
                <AdminStatusBadge status={selected.paymentStatus} />
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${selected.customerEmail}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/15 text-white hover:bg-white/5"
                >
                  <Mail size={12} /> Email Customer
                </a>
                <a
                  href={`tel:${selected.customerPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/15 text-white hover:bg-white/5"
                >
                  <Phone size={12} /> Call
                </a>
              </div>
            </div>

            {/* Price Calculation Breakdown */}
            <div className="rounded-2xl bg-[#010611]/75 border border-white/10 p-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Financial Breakdown
              </span>
              <div className="flex justify-between"><span>Base Price ({selected.quantity} units)</span><span className="font-mono">₹{selected.basePrice.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-emerald-300"><span>Discount</span><span className="font-mono">-₹{selected.discount.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>Platform Fee</span><span className="font-mono">₹{selected.platformFee.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>Taxes (GST)</span><span className="font-mono">₹{selected.taxes.toLocaleString('en-IN')}</span></div>
              <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold text-white">
                <span>Total Collected</span>
                <span className="text-[#38BDF8] font-mono">₹{selected.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Transition Lifecycle */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Lifecycle Transition
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_STATUSES.filter((st) => st !== 'REFUNDED').map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selected, st)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-colors ${
                      selected.bookingStatus === st
                        ? 'bg-[#00AEEF] text-[#010611] border-[#00AEEF]'
                        : 'bg-[#010611] border-white/15 text-[#CBD5E1] hover:text-white'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Protected Finance Refund Action */}
            {selected.bookingStatus !== 'REFUNDED' && selected.paymentStatus === 'SUCCESS' && (
              <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-400/30 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">Issue Full Refund (Finance RBAC)</p>
                  <p className="text-[#CBD5E1] mt-0.5">
                    Marks payment REFUNDED and notifies customer. Logged in Audit Trail.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRefundTarget(selected)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold shrink-0"
                >
                  <RotateCcw size={13} /> Refund ₹{selected.totalAmount.toLocaleString('en-IN')}
                </button>
              </div>
            )}

            {/* Internal Admin Notes */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Internal Operations Note
              </label>
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#010611] border border-white/15 text-white outline-none"
              />
              <button
                type="button"
                onClick={handleSaveNote}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 font-semibold text-white"
              >
                Save Note
              </button>
            </div>

            {/* Entity Timeline */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
                Booking Activity Timeline
              </span>
              <div className="border-l border-[#00AEEF]/35 pl-4 space-y-3">
                {selected.timeline.map((ev, i) => (
                  <div key={i}>
                    <p className="text-white font-medium">{ev.label}</p>
                    <span className="text-[10px] text-[#94A3B8]">
                      {new Date(ev.timestamp).toLocaleString('en-IN')} · {ev.actor}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AdminSlideOver>

      <AdminConfirmDialog
        open={Boolean(refundTarget)}
        title="Confirm Booking Refund"
        description={
          refundTarget
            ? `Issue refund of ₹${refundTarget.totalAmount.toLocaleString('en-IN')} for ${refundTarget.bookingRef}? This action requires FINANCE_ADMIN or SUPER_ADMIN permissions and records an immutable audit log.`
            : ''
        }
        confirmLabel="Issue Refund"
        destructive
        onCancel={() => setRefundTarget(null)}
        onConfirm={async () => {
          if (refundTarget) {
            await handleStatusChange(refundTarget, 'REFUNDED', { paymentStatus: 'REFUNDED' });
            setRefundTarget(null);
          }
        }}
      />

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
