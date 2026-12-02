'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  CreditCard,
  FileText,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useAccountData } from '@/context/AccountDataContext';
import { PaymentMethodEntry, WalletTransactionEntry } from '@/lib/auth/types';
import { EmptyState } from '@/components/dashboard/States';

export function PaymentsAndWalletSection() {
  const {
    paymentMethods,
    wallet,
    transactions,
    coupons,
    addPaymentMethod,
    removePaymentMethod,
    setDefaultPaymentMethod,
    topUpWallet,
  } = useAccountData();

  const [showAddMethod, setShowAddMethod] = useState(false);
  const [methodType, setMethodType] = useState<PaymentMethodEntry['type']>('upi');
  const [methodLabel, setMethodLabel] = useState('');
  const [upiOrLast4, setUpiOrLast4] = useState('');
  const [cardBrand, setCardBrand] = useState('Visa');
  const [expiry, setExpiry] = useState('09/29');

  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState(1000);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<WalletTransactionEntry | null>(null);

  const totalWallet = wallet.cashBalance + wallet.promoBalance;
  const rewardNextTarget = 2000;
  const rewardPct = Math.min(100, Math.round((wallet.travelPoints / rewardNextTarget) * 100));

  const handleAddMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiOrLast4.trim()) return;

    if (methodType === 'upi') {
      addPaymentMethod({
        type: 'upi',
        label: methodLabel.trim() || 'UPI Handle',
        maskedDetail: upiOrLast4.trim(),
        provider: 'UPI',
        expiryOrMeta: 'Instant Auto-Verify',
      });
    } else if (methodType === 'card') {
      const digits = upiOrLast4.replace(/\D/g, '').slice(-4).padStart(4, '0');
      addPaymentMethod({
        type: 'card',
        label: methodLabel.trim() || `${cardBrand} Card`,
        maskedDetail: `${cardBrand} •••• ${digits}`,
        provider: cardBrand,
        expiryOrMeta: `Exp ${expiry}`,
      });
    } else {
      addPaymentMethod({
        type: methodType,
        label: methodLabel.trim() || 'Net Banking',
        maskedDetail: upiOrLast4.trim(),
        provider: upiOrLast4.trim(),
        expiryOrMeta: 'Verified Bank',
      });
    }

    setMethodLabel('');
    setUpiOrLast4('');
    setShowAddMethod(false);
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Row: TripJugaadu Wallet + Offers & Rewards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* TripJugaadu Wallet */}
        <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#071B3A]/45 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00AEEF]/14 border border-[#00AEEF]/30 text-[#38BDF8] flex items-center justify-center shrink-0">
                <Wallet size={18} aria-hidden="true" />
              </div>
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-body)' }}
                  className="text-base font-semibold text-white normal-case tracking-normal"
                >
                  TripJugaadu Wallet
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Instant refunds, cashback, and one-click checkout balance.
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] block">
                Total Available
              </span>
              <span className="text-2xl font-bold text-white tabular-nums">
                ₹{totalWallet.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Real Cash vs Promotional Credits Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#010611]/60 border border-white/10 p-3.5">
              <span className="text-[11px] text-[#94A3B8] block">
                Wallet Cash (Refunds &amp; Top-ups)
              </span>
              <span className="mt-1 text-lg font-bold text-white tabular-nums block">
                ₹{wallet.cashBalance.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-[#14B8A6]">
                No expiry · 100% usable on any booking
              </span>
            </div>

            <div className="rounded-xl bg-[#010611]/60 border border-white/10 p-3.5">
              <span className="text-[11px] text-[#94A3B8] block">
                Promotional Credits (Cashback)
              </span>
              <span className="mt-1 text-lg font-bold text-[#38BDF8] tabular-nums block">
                ₹{wallet.promoBalance.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-[#94A3B8]">
                Apply up to 15% per eligible booking
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowTopUp((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold transition-colors"
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add Money</span>
            </button>
            <a
              href="#transaction-history"
              className="px-4 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-white transition-colors"
            >
              View Transactions
            </a>
            <Link
              href="/checkout"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-white/15 hover:border-[#00AEEF]/45 text-xs font-semibold text-[#38BDF8] transition-colors"
            >
              <span>Use Wallet</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>

          {showTopUp && (
            <div className="rounded-xl border border-[#00AEEF]/35 bg-[#010611]/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[500, 1000, 2500, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmount(amt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      topUpAmount === amt
                        ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                        : 'border-white/15 text-[#CBD5E1]'
                    }`}
                  >
                    +₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  topUpWallet(topUpAmount);
                  setShowTopUp(false);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#010611] text-xs font-bold"
              >
                Add ₹{topUpAmount.toLocaleString('en-IN')}
              </button>
            </div>
          )}
        </section>

        {/* Your Rewards */}
        <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#071B3A]/45 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Award size={17} className="text-[#00AEEF]" aria-hidden="true" />
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Your Rewards
              </h2>
            </div>

            <div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {wallet.travelPoints.toLocaleString('en-IN')} Travel Points
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">
                {wallet.travelPoints >= rewardNextTarget
                  ? 'Milestone unlocked: ₹500 partner lounge & gear credit ready.'
                  : `${(rewardNextTarget - wallet.travelPoints).toLocaleString('en-IN')} points away from ₹500 lounge & adventure credit.`}
              </p>
            </div>

            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                style={{ width: `${rewardPct}%` }}
                className="h-full rounded-full bg-[#14B8A6] transition-all duration-500"
              />
            </div>
          </div>

          <p className="text-xs text-[#94A3B8] border-t border-white/10 pt-3">
            Earn 1 Travel Point per ₹100 booked and 50 points for every verified trip review.
          </p>
        </section>
      </div>

      {/* Saved Payment Methods */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <CreditCard size={17} className="text-[#00AEEF]" aria-hidden="true" />
            <div>
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-semibold text-white normal-case tracking-normal"
              >
                Saved Payment Methods
              </h2>
              <p className="text-xs text-[#94A3B8]">
                UPI, masked cards, and net banking — full card numbers are never stored.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddMethod((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-[#00AEEF]/45 text-xs font-semibold text-white transition-colors"
          >
            {showAddMethod ? <X size={14} /> : <Plus size={14} />}
            <span>{showAddMethod ? 'Close' : 'Add payment method'}</span>
          </button>
        </div>

        {showAddMethod && (
          <form
            onSubmit={handleAddMethod}
            className="rounded-xl border border-[#00AEEF]/35 bg-[#010611]/70 p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Type</label>
                <select
                  value={methodType}
                  onChange={(e) =>
                    setMethodType(e.target.value as PaymentMethodEntry['type'])
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#071B3A]/70 border border-white/15 text-xs text-white outline-none"
                >
                  <option value="upi">UPI ID</option>
                  <option value="card">Credit / Debit Card (Last 4)</option>
                  <option value="netbanking">Net Banking</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Label</label>
                <input
                  type="text"
                  value={methodLabel}
                  onChange={(e) => setMethodLabel(e.target.value)}
                  placeholder={methodType === 'upi' ? 'Personal UPI' : 'HDFC Visa'}
                  className="w-full px-3 py-2 rounded-lg bg-[#071B3A]/70 border border-white/15 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">
                  {methodType === 'upi'
                    ? 'UPI Address'
                    : methodType === 'card'
                      ? 'Last 4 Digits Only'
                      : 'Bank Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={methodType === 'card' ? 4 : 48}
                  value={upiOrLast4}
                  onChange={(e) => setUpiOrLast4(e.target.value)}
                  placeholder={
                    methodType === 'upi'
                      ? 'name@okicici'
                      : methodType === 'card'
                        ? '4821'
                        : 'ICICI Bank'
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#071B3A]/70 border border-white/15 text-xs text-white outline-none"
                />
              </div>
              {methodType === 'card' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#94A3B8] mb-1">Network</label>
                    <select
                      value={cardBrand}
                      onChange={(e) => setCardBrand(e.target.value)}
                      className="w-full px-2 py-2 rounded-lg bg-[#071B3A]/70 border border-white/15 text-xs text-white outline-none"
                    >
                      <option value="Visa">Visa</option>
                      <option value="Mastercard">Mastercard</option>
                      <option value="RuPay">RuPay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#94A3B8] mb-1">Expiry</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      placeholder="09/29"
                      className="w-full px-2 py-2 rounded-lg bg-[#071B3A]/70 border border-white/15 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                  >
                    Save Method
                  </button>
                </div>
              )}
            </div>
            {methodType === 'card' && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-[#94A3B8] flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-400" />
                  Only masked last-4 metadata is saved locally; Razorpay handles tokenized checkout.
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
                >
                  Save Card
                </button>
              </div>
            )}
          </form>
        )}

        {paymentMethods.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className="rounded-xl border border-white/10 bg-[#010611]/55 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      {method.maskedDetail}
                    </span>
                    {method.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-[#00AEEF]/14 border border-[#00AEEF]/35 text-[10px] font-semibold text-[#38BDF8]">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-0.5 truncate">
                    {method.label} · {method.expiryOrMeta}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!method.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultPaymentMethod(method.id)}
                      className="text-[11px] font-medium text-[#38BDF8] hover:text-white"
                    >
                      Set default
                    </button>
                  )}

                  {confirmRemoveId === method.id ? (
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          removePaymentMethod(method.id);
                          setConfirmRemoveId(null);
                        }}
                        className="px-2.5 py-1 rounded-md bg-red-500 text-white font-semibold"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(null)}
                        className="px-2 py-1 rounded-md bg-white/10 text-white"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveId(method.id)}
                      aria-label={`Remove ${method.maskedDetail}`}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-300 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CreditCard size={20} />}
            title="No saved payment methods"
            description="Save a UPI ID or masked card reference for faster TripJugaadu checkouts."
            ctaLabel="Add Payment Method"
            onAction={() => setShowAddMethod(true)}
          />
        )}
      </section>

      {/* Offers & Available Coupons */}
      <section className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <Tag size={17} className="text-[#00AEEF]" aria-hidden="true" />
          <div>
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-semibold text-white normal-case tracking-normal"
            >
              Offers &amp; Available Coupons
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Apply eligible codes inside Trip Builder or Checkout.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="rounded-xl border border-white/10 bg-[#010611]/55 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-[#00AEEF]/12 border border-[#00AEEF]/35 text-[#38BDF8]">
                    {coupon.code}
                  </span>
                  <span className="text-xs font-semibold text-emerald-300">
                    {coupon.discountLabel}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-white">{coupon.title}</p>
                <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">{coupon.terms}</p>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                <span>Min ₹{coupon.minBookingAmount.toLocaleString('en-IN')} · Exp {coupon.expiresAt}</span>
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(coupon.code)}
                  className="inline-flex items-center gap-1 text-[#38BDF8] hover:text-white font-semibold shrink-0"
                >
                  {copiedCode === coupon.code ? (
                    <>
                      <Check size={12} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Transaction History */}
      <section
        id="transaction-history"
        className="rounded-2xl border border-white/10 bg-[#071B3A]/40 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-semibold text-white normal-case tracking-normal"
          >
            Transaction History
          </h2>
          <span className="text-xs text-[#94A3B8]">{transactions.length} entries</span>
        </div>

        {transactions.length > 0 ? (
          <div className="divide-y divide-white/8">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {txn.description}
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    · {txn.invoiceRef}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      txn.direction === 'credit' ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {txn.direction === 'credit' ? '+' : '-'}₹
                    {txn.amount.toLocaleString('en-IN')}
                  </span>

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-white/15 text-[#CBD5E1]">
                    {txn.status}
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveInvoice(txn)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:text-white"
                  >
                    <FileText size={13} aria-hidden="true" />
                    <span>Invoice</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FileText size={20} />}
            title="No transactions yet"
            description="Your booking payments, refunds, and wallet top-ups will appear here with downloadable invoices."
            ctaLabel="Explore Stays & Trips"
            ctaHref="/explore"
          />
        )}
      </section>

      {/* Invoice Modal */}
      {activeInvoice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Transaction invoice"
          className="fixed inset-0 z-50 bg-[#010611]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#041024] p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#38BDF8] font-semibold">
                  TripJugaadu Receipt
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">
                  {activeInvoice.invoiceRef}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                aria-label="Close invoice"
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-[#94A3B8]">Description</dt>
                <dd className="text-white text-right font-medium">
                  {activeInvoice.description}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#94A3B8]">Date</dt>
                <dd className="text-white">
                  {new Date(activeInvoice.createdAt).toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#94A3B8]">Status</dt>
                <dd className="text-emerald-300 font-semibold">{activeInvoice.status}</dd>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-white/10 text-sm">
                <dt className="text-white font-semibold">Amount</dt>
                <dd className="text-white font-bold tabular-nums">
                  ₹{activeInvoice.amount.toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-[#00AEEF] text-[#010611] text-xs font-bold"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
