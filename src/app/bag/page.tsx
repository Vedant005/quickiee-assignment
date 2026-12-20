'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { BagItemRow } from '@/components/bag/BagItemRow';
import { PriceBreakdown } from '@/components/bag/PriceBreakdown';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { COUPONS } from '@/data/coupons';
import { PRODUCTS } from '@/data/products';
import {
  calculateOrderTotals,
  FREE_DELIVERY_THRESHOLD,
  formatINR,
} from '@/lib/pricing';
import { useShopStore } from '@/store/useShopStore';

export default function BagPage() {
  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const bag = useShopStore((s) => s.bag);
  const appliedCouponCode = useShopStore((s) => s.appliedCouponCode);
  const lastRemoved = useShopStore((s) => s.lastRemoved);
  const undoRemove = useShopStore((s) => s.undoRemove);
  const dismissUndo = useShopStore((s) => s.dismissUndo);
  const removeCoupon = useShopStore((s) => s.removeCoupon);

  const appliedCoupon =
    COUPONS.find((c) => c.code === appliedCouponCode) ?? null;

  const totals = calculateOrderTotals(bag, PRODUCTS, appliedCoupon);
  const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
  const removedProduct = lastRemoved
    ? productMap.get(lastRemoved.item.productId)
    : null;

  const freeDeliveryProgress = Math.min(
    100,
    Math.round((totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader />

      <main className="mx-auto max-w-[1440px] px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-ink hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Continue shopping</span>
            </Link>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Your Bag{' '}
              {hasHydrated && totals.itemCount > 0 && (
                <span className="text-muted-ink">({totals.itemCount})</span>
              )}
            </h1>
          </div>
        </div>

        {/* Undo Banner */}
        {hasHydrated && lastRemoved && removedProduct && (
          <div
            role="status"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/20 bg-surface px-4 py-3"
          >
            <p className="text-xs font-medium text-ink sm:text-sm">
              Removed <strong>{removedProduct.name}</strong> from your bag.
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={undoRemove}
                className="h-8 gap-1.5 border-ink bg-canvas px-3 text-xs font-bold text-ink hover:bg-secondary"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Undo</span>
              </Button>
              <button
                type="button"
                onClick={dismissUndo}
                aria-label="Dismiss undo notice"
                className="rounded p-1.5 text-muted-ink hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {!hasHydrated ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <Skeleton className="h-40 w-full rounded-xl bg-surface" />
              <Skeleton className="h-40 w-full rounded-xl bg-surface" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-72 w-full rounded-xl bg-surface" />
            </div>
          </div>
        ) : bag.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-canvas">
              <ShoppingBag
                className="h-7 w-7 text-ink"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-ink">
              Your bag is empty
            </h2>
            <p className="mt-2 max-w-sm text-sm text-muted-ink">
              Looks like you haven&apos;t added any drops yet. Explore our
              latest utility overshirts, sneakers, and accessories.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-7 text-sm font-bold text-surface transition-colors hover:bg-ink/90"
            >
              <span>Explore Catalogue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Free Delivery + Items */}
            <div className="space-y-4 lg:col-span-8">
              {/* Free Delivery Progress */}
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-ink sm:text-sm">
                  {totals.amountForFreeDelivery === 0 ? (
                    <>
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>
                        Free delivery unlocked on this order (above{' '}
                        {formatINR(FREE_DELIVERY_THRESHOLD)}).
                      </span>
                    </>
                  ) : (
                    <>
                      <Truck
                        className="h-4 w-4 shrink-0 text-crimson"
                        aria-hidden="true"
                      />
                      <span>
                        Add{' '}
                        <strong className="text-crimson tabular-nums">
                          {formatINR(totals.amountForFreeDelivery)}
                        </strong>{' '}
                        more for free delivery (otherwise ₹49).
                      </span>
                    </>
                  )}
                </div>
                <div
                  aria-hidden="true"
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary"
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      totals.amountForFreeDelivery === 0
                        ? 'bg-emerald-600'
                        : 'bg-crimson'
                    }`}
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
              </div>

              {/* Bag Items */}
              <div className="space-y-3">
                {bag.map((item) => {
                  const product = productMap.get(item.productId);
                  if (!product) return null;
                  return (
                    <BagItemRow
                      key={`${item.productId}-${item.variantId}`}
                      item={item}
                      product={product}
                    />
                  );
                })}
              </div>
            </div>

            {/* Right Column: Coupons + Price Breakdown */}
            <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
              {/* Coupon Box */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-crimson" aria-hidden="true" />
                    <h2 className="text-sm font-bold text-ink">Coupons</h2>
                  </div>
                  <Link
                    href="/coupons"
                    className="text-xs font-bold text-crimson underline-offset-4 hover:underline"
                  >
                    {appliedCoupon ? 'Change' : 'View all'}
                  </Link>
                </div>

                {appliedCoupon ? (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-emerald-900">
                        {appliedCoupon.code}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-emerald-800">
                        Saving {formatINR(totals.couponDiscount)}
                      </p>
                    </div>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={removeCoupon}
                      className="h-8 px-2.5 text-xs font-bold text-crimson hover:bg-emerald-100 hover:text-crimson"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <Link
                    href="/coupons"
                    className="mt-3 flex h-11 items-center justify-between rounded-lg border border-dashed border-ink/30 bg-canvas px-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                  >
                    <span>Apply a coupon code</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>

              {/* Price Summary */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <h2 className="mb-4 font-display text-lg font-bold text-ink">
                  Price Summary
                </h2>
                <PriceBreakdown
                  totals={totals}
                  appliedCouponCode={appliedCoupon?.code ?? null}
                />

                <Link
                  href="/checkout"
                  className="mt-5 hidden h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-bold text-surface transition-colors hover:bg-ink/90 lg:inline-flex"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Mobile Sticky Checkout Bar */}
      {hasHydrated && bag.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
            <div className="tabular-nums">
              <p className="text-[11px] font-medium text-muted-ink">
                Total payable
              </p>
              <p className="text-lg font-extrabold text-ink">
                {formatINR(totals.amountPayable)}
              </p>
            </div>
            <Link
              href="/checkout"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-bold text-surface transition-colors hover:bg-ink/90 sm:max-w-xs"
            >
              <span>Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
