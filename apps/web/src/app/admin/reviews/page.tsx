'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Eye, EyeOff, MessageSquare, ShieldAlert, Star } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminReview } from '@/lib/admin/types';

export default function AdminReviewsPage() {
  const [rows, setRows] = useState<AdminReview[]>([]);
  const [selected, setSelected] = useState<AdminReview | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminReview[]>('reviews');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateReview = async (
    review: AdminReview,
    updates: Partial<AdminReview>,
    successMsg: string
  ) => {
    const res = await patchEntityApi<AdminReview>('reviews', {
      id: review.id,
      ...updates,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Review moderation failed.' });
      return;
    }
    setToast({ type: 'success', text: successMsg });
    if (res.data) setSelected(res.data);
    load();
  };

  const columns: AdminColumn<AdminReview>[] = [
    {
      key: 'author',
      label: 'Traveller',
      sortValue: (r) => r.authorName,
      render: (r) => (
        <div>
          <span className="font-semibold text-white block">{r.authorName}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {r.destination} • {r.serviceTitle}
          </span>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      sortValue: (r) => r.rating,
      render: (r) => (
        <span className="inline-flex items-center gap-1 font-bold text-amber-300">
          <Star size={12} className="fill-amber-300" />
          {r.rating}.0
        </span>
      ),
    },
    {
      key: 'comment',
      label: 'Review Excerpt',
      render: (r) => (
        <p className="text-xs text-[#CBD5E1] line-clamp-2 max-w-md">{r.comment}</p>
      ),
    },
    {
      key: 'status',
      label: 'Moderation',
      render: (r) => <AdminStatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          {r.status !== 'APPROVED' && (
            <button
              type="button"
              onClick={() => updateReview(r, { status: 'APPROVED' }, 'Review approved & published.')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-[11px] font-semibold text-emerald-200"
            >
              <Check size={12} />
              Approve
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSelected(r);
              setReplyDraft(r.adminReply || '');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:border-[#00AEEF]/50 text-[11px] font-semibold text-white"
          >
            <Eye size={12} />
            Inspect
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell
      title="Reviews & Trust Moderation"
      subtitle="Approve authentic reviews, post official TripJugaadu responses, and hide abusive spam."
      resource="reviews"
    >
      <div className="mb-4 rounded-2xl border border-[#00AEEF]/25 bg-[#00AEEF]/10 p-4 flex items-start gap-3">
        <ShieldAlert size={18} className="text-[#38BDF8] shrink-0 mt-0.5" />
        <div className="text-xs text-[#CBD5E1] leading-relaxed">
          <strong className="text-white block mb-0.5">Trust Integrity Safeguard</strong>
          Do not hide genuine negative reviews that comply with community guidelines. Use{' '}
          <strong className="text-white">Post Official Reply</strong> to transparently acknowledge issues and resolve traveller concerns.
        </div>
      </div>

      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search reviews by author, destination, or comment..."
        statusOptions={['PENDING', 'APPROVED', 'HIDDEN', 'REPORTED']}
        getStatus={(r) => r.status}
        exportFilename="tripjugaadu-reviews.csv"
      />

      <AdminSlideOver
        open={Boolean(selected)}
        title={selected ? `Review by ${selected.authorName}` : 'Review Moderation'}
        subtitle={selected ? `${selected.serviceTitle} • ${selected.destination}` : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                  <Star size={14} className="fill-amber-300" /> {selected.rating} / 5
                </span>
                <AdminStatusBadge status={selected.status} />
              </div>
              <p className="text-sm text-white leading-relaxed">{selected.comment}</p>
              {selected.reportReason && (
                <p className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-400/25 rounded-lg p-2">
                  Report Flag: {selected.reportReason}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateReview(selected, { status: 'APPROVED' }, 'Review approved & shown on website.')}
                className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-semibold inline-flex items-center gap-1.5"
              >
                <Check size={13} /> Approve & Publish
              </button>
              <button
                type="button"
                onClick={() => updateReview(selected, { status: 'HIDDEN' }, 'Abusive/spam review hidden.')}
                className="px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-[#CBD5E1] font-semibold inline-flex items-center gap-1.5"
              >
                <EyeOff size={13} /> Hide (Policy Violation)
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] space-y-2.5">
              <label className="text-[11px] uppercase tracking-[0.14em] text-[#38BDF8] font-bold flex items-center gap-1.5">
                <MessageSquare size={12} /> Official TripJugaadu Response
              </label>
              <textarea
                rows={3}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Write a transparent, helpful public response..."
                className="w-full px-3 py-2 rounded-xl bg-[#041024] border border-white/15 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => updateReview(selected, { adminReply: replyDraft }, 'Official admin reply published.')}
                className="px-4 py-2 rounded-xl bg-[#00AEEF] text-[#010611] font-bold text-xs"
              >
                Save Official Reply
              </button>
            </div>
          </div>
        )}
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
