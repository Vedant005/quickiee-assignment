'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Sparkles,
  Tag,
} from 'lucide-react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { COUPONS } from '@/data/coupons';
import { PRODUCTS } from '@/data/products';
import {
  calculateOrderTotals,
  evaluateCoupon,
  findBestCouponCode,
  formatINR,
} from '@/lib/pricing';
import { useShopStore } from '@/store/useShopStore';

export default function CouponsPage() {
  const router = useRouter();
  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const bag = useShopStore((s) => s.bag);
  const appliedCouponCode = useShopStore((s) => s.appliedCouponCode);
  const applyCoupon = useShopStore((s) => s.applyCoupon);
  const removeCoupon = useShopStore((s) => s.removeCoupon);

  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedTerms, setExpandedTerms] = useState<Record<string, boolean>>(
    {}
  );

  const totals = calculateOrderTotals(bag, PRODUCTS, null);
  const bestCouponCode = findBestCouponCode(COUPONS, totals.subtotal);

  const evaluated = COUPONS.map((coupon) => ({
    coupon,
    ...evaluateCoupon(coupon, totals.subtotal),
  }));

  const availableCoupons = evaluated.filter((entry) => entry.eligible);
  const unavailableCoupons = evaluated.filter((entry) => !entry.eligible);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(manualCode);
    if (!res.ok) {
      setManualError(res.error ?? 'Could not apply coupon.');
      return;
    }
    setManualError(null);
    router.push('/bag');
  };

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    if (!res.ok) {
      setManualError(res.error ?? 'Could not apply coupon.');
      return;
    }
    router.push('/bag');
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const toggleTerms = (code: string) => {
    setExpandedTerms((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 pt-6 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/bag"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-ink hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to bag</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Apply Coupon
            </h1>
            {hasHydrated && (
              <p className="text-xs font-semibold text-muted-ink tabular-nums sm:text-sm">
                Bag subtotal:{' '}
                <strong className="text-ink">{formatINR(totals.subtotal)}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Manual Entry Box */}
        <section
          aria-label="Enter coupon code manually"
          className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
        >
          <form
            onSubmit={handleManualSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="flex-1">
              <label htmlFor="manual-coupon-input" className="sr-only">
                Enter coupon code
              </label>
              <Input
                id="manual-coupon-input"
                type="text"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value.toUpperCase());
                  if (manualError) setManualError(null);
                }}
                placeholder="Enter coupon code (e.g. FIT15, DROP200)"
                className="h-11 border-border bg-canvas font-mono text-sm uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-muted-ink"
              />
            </div>
            <Button
              type="submit"
              className="h-11 rounded-md bg-ink px-6 text-xs font-bold text-surface hover:bg-ink/90"
            >
              Apply Code
            </Button>
          </form>

          {manualError && (
            <p
              role="alert"
              className="mt-2.5 text-xs font-semibold text-crimson"
            >
              {manualError}
            </p>
          )}
        </section>

        {/* Available Coupons */}
        <section aria-label="Available coupons" className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink">
              Available ({availableCoupons.length})
            </h2>
            {appliedCouponCode && (
              <button
                type="button"
                onClick={removeCoupon}
                className="text-xs font-bold text-crimson underline-offset-4 hover:underline"
              >
                Remove {appliedCouponCode}
              </button>
            )}
          </div>

          {availableCoupons.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-6 text-center">
              <Tag
                className="mx-auto mb-2 h-6 w-6 text-muted-ink/50"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-ink">
                No coupons unlocked yet
              </p>
              <p className="mt-1 text-xs text-muted-ink">
                {totals.subtotal === 0
                  ? 'Add items to your bag to unlock coupon savings.'
                  : 'Add a bit more to your bag to unlock one of the offers below.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {availableCoupons.map(({ coupon, discountAmount }) => {
                const isApplied = appliedCouponCode === coupon.code;
                const isBest = bestCouponCode === coupon.code;
                const isExpanded = Boolean(expandedTerms[coupon.code]);

                return (
                  <article
                    key={coupon.code}
                    className={`rounded-xl border bg-surface p-4 sm:p-5 ${
                      isBest ? 'border-ink' : 'border-border'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-md border border-dashed border-ink/40 bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-ink">
                            {coupon.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(coupon.code)}
                            aria-label={`Copy coupon code ${coupon.code}`}
                            className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-semibold text-muted-ink hover:bg-secondary hover:text-ink"
                          >
                            {copiedCode === coupon.code ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                <span className="text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {isBest && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-crimson px-2.5 py-0.5 text-[11px] font-bold text-crimson-foreground">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              Best offer
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 text-base font-extrabold text-ink">
                          {coupon.title}{' '}
                          <span className="text-sm font-bold text-emerald-700 tabular-nums">
                            (Save {formatINR(discountAmount)})
                          </span>
                        </h3>
                        <p className="mt-1 text-xs text-muted-ink sm:text-sm">
                          {coupon.description}
                        </p>
                        <p className="mt-2 text-[11px] font-medium text-muted-ink">
                          Min order {formatINR(coupon.minOrder)} · Expires{' '}
                          {coupon.expiry}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {isApplied ? (
                          <Button
                            variant="outline"
                            onClick={removeCoupon}
                            className="h-10 border-crimson text-xs font-bold text-crimson hover:bg-crimson/5"
                          >
                            Applied · Remove
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleApplyCoupon(coupon.code)}
                            className="h-10 bg-ink px-5 text-xs font-bold text-surface hover:bg-ink/90"
                          >
                            Apply
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Expandable Terms */}
                    <div className="mt-3 border-t border-border pt-2.5">
                      <button
                        type="button"
                        onClick={() => toggleTerms(coupon.code)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-muted-ink hover:text-ink"
                      >
                        <span>{isExpanded ? 'Hide terms' : 'View terms'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {isExpanded && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-ink">
                          {coupon.terms.map((term) => (
                            <li key={term}>{term}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Unavailable Coupons */}
        {unavailableCoupons.length > 0 && (
          <section aria-label="Unavailable coupons" className="mt-8">
            <h2 className="mb-3 font-display text-xl font-bold text-ink">
              Unavailable ({unavailableCoupons.length})
            </h2>
            <div className="space-y-3">
              {unavailableCoupons.map(({ coupon, reason }) => {
                const isExpanded = Boolean(expandedTerms[coupon.code]);
                return (
                  <article
                    key={coupon.code}
                    className="rounded-xl border border-border bg-surface/70 p-4 opacity-85 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-md border border-dashed border-border bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-muted-ink">
                            {coupon.code}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-crimson">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            {reason}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-ink">
                          {coupon.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-ink">
                          {coupon.description}
                        </p>
                        <p className="mt-1.5 text-[11px] font-medium text-muted-ink">
                          Min order {formatINR(coupon.minOrder)} · Expires{' '}
                          {coupon.expiry}
                        </p>
                      </div>

                      <Button
                        disabled
                        variant="outline"
                        className="h-10 shrink-0 border-border text-xs font-bold"
                      >
                        Locked
                      </Button>
                    </div>

                    <div className="mt-3 border-t border-border pt-2.5">
                      <button
                        type="button"
                        onClick={() => toggleTerms(coupon.code)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-muted-ink hover:text-ink"
                      >
                        <span>{isExpanded ? 'Hide terms' : 'View terms'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {isExpanded && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-ink">
                          {coupon.terms.map((term) => (
                            <li key={term}>{term}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
