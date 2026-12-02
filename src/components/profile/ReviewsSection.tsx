'use client';

import React, { useState } from 'react';
import {
  Camera,
  Edit3,
  MessageSquareText,
  Plus,
  Star,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { EmptyState } from '@/components/dashboard/States';

export function ReviewsSection() {
  const { reviews, addReview, updateReview, deleteReview } = useAccountData();

  const [showWriteForm, setShowWriteForm] = useState(false);
  const [destination, setDestination] = useState('Rishikesh, Uttarakhand');
  const [itemTitle, setItemTitle] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalPhotos = reviews.reduce((acc, r) => acc + r.photos.length, 0);
  const totalHelpful = reviews.reduce((acc, r) => acc + r.helpfulVotes, 0);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  const handleCreateReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim() || !comment.trim()) return;
    addReview({ destination, itemTitle, rating, comment });
    setItemTitle('');
    setComment('');
    setRating(5);
    setShowWriteForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Contribution Summary */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-semibold text-white normal-case tracking-normal"
          >
            Your Travel Contributions
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Help fellow travellers choose trusted stays, guides, and adventure batches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="font-bold text-white tabular-nums block">
                {reviews.length}
              </span>
              <span className="text-[#94A3B8]">Reviews</span>
            </div>
            <div>
              <span className="font-bold text-white tabular-nums block">
                {totalPhotos}
              </span>
              <span className="text-[#94A3B8]">Photos</span>
            </div>
            <div>
              <span className="font-bold text-white tabular-nums block">{avgRating}</span>
              <span className="text-[#94A3B8]">Avg Rating</span>
            </div>
            <div>
              <span className="font-bold text-[#38BDF8] tabular-nums block">
                {totalHelpful}
              </span>
              <span className="text-[#94A3B8]">Helpful</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowWriteForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
          >
            {showWriteForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showWriteForm ? 'Close' : 'Write Review'}</span>
          </button>
        </div>
      </section>

      {showWriteForm && (
        <form
          onSubmit={handleCreateReview}
          className="rounded-2xl border border-[#00AEEF]/35 bg-[#071B3A]/55 p-5 space-y-4"
        >
          <h3
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-sm font-semibold text-white normal-case tracking-normal"
          >
            Share a Trip Review (+50 Travel Points)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Destination</label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">
                Stay or Experience
              </label>
              <input
                type="text"
                required
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                placeholder="e.g. Riverside Luxury Retreat"
                className="w-full px-3.5 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Rating</label>
              <div className="flex items-center gap-1.5 py-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1"
                  >
                    <Star
                      size={18}
                      className={
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#64748B]'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Your Review</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What stood out about the host, safety briefing, location, or pacing?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
            >
              Publish Review
            </button>
          </div>
        </form>
      )}

      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isEditing = editingId === review.id;
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-medium text-[#38BDF8]">
                      {review.destination}
                    </span>
                    <h3
                      style={{ fontFamily: 'var(--font-body)' }}
                      className="text-base font-semibold text-white normal-case tracking-normal mt-0.5"
                    >
                      {review.itemTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Rated ${review.rating} out of 5`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={13}
                          className={
                            idx < review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-[#475569]'
                          }
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#94A3B8]">{review.date}</span>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setEditRating(star)}
                          className="p-0.5"
                        >
                          <Star
                            size={16}
                            className={
                              star <= editRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#64748B]'
                            }
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-[#CBD5E1]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateReview(review.id, editRating, editComment);
                          setEditingId(null);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-[#00AEEF] text-[#010611] text-xs font-bold"
                      >
                        Save Review
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    {review.comment}
                  </p>
                )}

                {review.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {review.photos.map((photo, idx) => (
                      <img
                        key={idx}
                        src={photo}
                        alt={`${review.itemTitle} photo ${idx + 1}`}
                        loading="lazy"
                        className="w-20 h-16 rounded-lg object-cover border border-white/10"
                      />
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4 text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1.5">
                      <ThumbsUp size={13} className="text-[#00AEEF]" aria-hidden="true" />
                      <span>{review.helpfulVotes} helpful</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Camera size={13} aria-hidden="true" />
                      <span>{review.photos.length} photos</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(review.id);
                        setEditRating(review.rating);
                        setEditComment(review.comment);
                      }}
                      className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white"
                    >
                      <Edit3 size={13} aria-hidden="true" />
                      <span>Edit Review</span>
                    </button>

                    {confirmDeleteId === review.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteReview(review.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-md bg-red-500 text-white font-semibold"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-md bg-white/10 text-white"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(review.id)}
                        className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-red-300"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                        <span>Delete Review</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<MessageSquareText size={20} />}
          title="No reviews written yet"
          description="After completing a trip or activity, share honest notes to help other TripJugaadu travellers."
          ctaLabel="Write Your First Review"
          onAction={() => setShowWriteForm(true)}
        />
      )}
    </div>
  );
}
