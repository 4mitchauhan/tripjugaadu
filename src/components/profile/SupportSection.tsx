'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  LifeBuoy,
  MessageSquarePlus,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { EmptyState } from '@/components/dashboard/States';

const QUICK_TOPICS = [
  { id: 'Booking issue', hint: 'Confirmations, timing changes, guest count' },
  { id: 'Payment issue', hint: 'Failed charges, UPI timeout, duplicate debit' },
  { id: 'Cancellation', hint: '48h free cancellation & weather holds' },
  { id: 'Refund', hint: 'Track refund status & wallet credit' },
  { id: 'Change booking', hint: 'Reschedule check-in or rafting batch' },
  { id: 'Contact provider', hint: 'Operator phone, meeting point, pickup' },
  { id: 'Account issue', hint: 'Email verification, login OTP, security' },
];

const STATUS_BADGE: Record<'Open' | 'Waiting' | 'Resolved', string> = {
  Open: 'bg-[#00AEEF]/14 text-[#38BDF8] border-[#00AEEF]/35',
  Waiting: 'bg-amber-500/14 text-amber-200 border-amber-400/35',
  Resolved: 'bg-emerald-500/14 text-emerald-300 border-emerald-400/35',
};

export function SupportSection() {
  const { bookings, supportTickets, createSupportTicket } = useAccountData();

  const [query, setQuery] = useState('');
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [category, setCategory] = useState('Booking issue');
  const [bookingRef, setBookingRef] = useState(bookings[0]?.bookingRef || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_TOPICS;
    return QUICK_TOPICS.filter(
      (t) => t.id.toLowerCase().includes(q) || t.hint.toLowerCase().includes(q)
    );
  }, [query]);

  const handleOpenTopic = (topicId: string) => {
    setCategory(topicId);
    setSubject(topicId);
    setShowNewTicket(true);
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    createSupportTicket({
      subject,
      category,
      bookingRef: bookingRef.trim() || undefined,
      message,
    });
    setSubject('');
    setMessage('');
    setShowNewTicket(false);
  };

  return (
    <div className="space-y-6">
      {/* Search & Emergency Assistance */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/45 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-semibold text-white normal-case tracking-normal"
            >
              Need help?
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Search booking, refund, or trip topics, or message TripJugaadu Concierge directly.
            </p>
          </div>

          <a
            href="tel:+91180087474357"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/12 border border-amber-400/35 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors shrink-0"
          >
            <PhoneCall size={14} aria-hidden="true" />
            <span>24×7 Trip Emergency Helpline: +91 1800-TRIP-HELP</span>
          </a>
        </div>

        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bookings, payments, trips..."
            aria-label="Search help topics"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-sm text-white placeholder-[#94A3B8] outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {filteredTopics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => handleOpenTopic(topic.id)}
              className="rounded-xl border border-white/10 hover:border-[#00AEEF]/45 bg-[#010611]/55 p-3.5 text-left transition-colors"
            >
              <span className="text-xs font-semibold text-white block">{topic.id}</span>
              <span className="text-[11px] text-[#94A3B8] block mt-0.5">
                {topic.hint}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* New Support Ticket Form */}
      {showNewTicket && (
        <form
          onSubmit={handleSubmitTicket}
          className="rounded-2xl border border-[#00AEEF]/35 bg-[#071B3A]/55 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-sm font-semibold text-white normal-case tracking-normal"
            >
              Create Support Request
            </h3>
            <button
              type="button"
              onClick={() => setShowNewTicket(false)}
              className="text-[#94A3B8] hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Topic</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none"
              >
                {QUICK_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">
                Related Booking (Optional)
              </label>
              <select
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none"
              >
                <option value="">General account question</option>
                {bookings.map((b) => (
                  <option key={b.id} value={b.bookingRef}>
                    {b.bookingRef} — {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary"
                className="w-full px-3 py-2 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Details</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details so our operations desk can resolve this fast..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010611] border border-white/15 text-xs text-white outline-none resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
            >
              Submit Request
            </button>
          </div>
        </form>
      )}

      {/* My Support Requests */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <LifeBuoy size={16} className="text-[#00AEEF]" aria-hidden="true" />
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-semibold text-white normal-case tracking-normal"
            >
              My Support Requests
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/help"
              className="text-xs font-medium text-[#94A3B8] hover:text-white inline-flex items-center gap-1"
            >
              <HelpCircle size={13} />
              <span>FAQs</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowNewTicket(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
            >
              <MessageSquarePlus size={13} />
              <span>New Request</span>
            </button>
          </div>
        </div>

        {supportTickets.length > 0 ? (
          <div className="space-y-3">
            {supportTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-xl border border-white/10 bg-[#010611]/55 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#38BDF8]">
                      {ticket.id}
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {ticket.subject}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                      STATUS_BADGE[ticket.status]
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>
                <p className="text-xs text-[#CBD5E1]">{ticket.lastMessage}</p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#94A3B8]">
                  <span>{ticket.category}</span>
                  {ticket.bookingRef && <span>Ref: {ticket.bookingRef}</span>}
                  <span>
                    Updated{' '}
                    {new Date(ticket.updatedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<LifeBuoy size={20} />}
            title="No support requests"
            description="Need a schedule change, invoice copy, or operator callback? Open a request anytime."
            ctaLabel="Open Support Request"
            onAction={() => setShowNewTicket(true)}
          />
        )}
      </section>
    </div>
  );
}
