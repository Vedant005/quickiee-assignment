"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock, ShoppingBag } from "lucide-react";
import { PriceBreakdown } from "@/components/bag/PriceBreakdown";
import { AddressSection } from "@/components/checkout/AddressSection";
import { DeliverySlotPicker } from "@/components/checkout/DeliverySlotPicker";
import {
  PaymentSection,
  type PaymentValidationState,
} from "@/components/checkout/PaymentSection";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DELIVERY_SLOTS } from "@/data/addresses";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import {
  calculateOrderTotals,
  formatINR,
  generateOrderId,
} from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";
import type { OrderReceipt, OrderReceiptItem } from "@/types/shop";

export default function CheckoutPage() {
  const router = useRouter();
  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const bag = useShopStore((s) => s.bag);
  const appliedCouponCode = useShopStore((s) => s.appliedCouponCode);
  const addresses = useShopStore((s) => s.addresses);
  const selectedAddressId = useShopStore((s) => s.selectedAddressId);
  const selectedSlotId = useShopStore((s) => s.selectedSlotId);
  const setLastOrder = useShopStore((s) => s.setLastOrder);
  const clearBag = useShopStore((s) => s.clearBag);

  const [paymentState, setPaymentState] = useState<PaymentValidationState>({
    valid: false,
    method: "upi",
    summary: "",
    shouldSimulateFail: false,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const processingLockRef = useRef(false);
  const paymentTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (paymentTimerRef.current !== null) {
        window.clearTimeout(paymentTimerRef.current);
      }
      processingLockRef.current = false;
    };
  }, []);

  const handleValidationChange = useCallback((next: PaymentValidationState) => {
    setPaymentState(next);
  }, []);

  const appliedCoupon =
    COUPONS.find((c) => c.code === appliedCouponCode) ?? null;
  const totals = calculateOrderTotals(bag, PRODUCTS, appliedCoupon);
  const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
  const activeSlot =
    DELIVERY_SLOTS.find((s) => s.id === selectedSlotId) ?? DELIVERY_SLOTS[0];

  const canPay =
    hasHydrated &&
    bag.length > 0 &&
    Boolean(activeAddress) &&
    paymentState.valid &&
    !isProcessing;

  const handlePay = () => {
    if (!canPay || processingLockRef.current || !activeAddress) return;
    processingLockRef.current = true;
    setIsProcessing(true);

    const receiptItems: OrderReceiptItem[] = bag
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.id === item.variantId) ??
          product.variants[0];
        return {
          productId: product.id,
          brand: product.brand,
          name: product.name,
          variantLabel: variant?.label ?? "Standard",
          image: product.images[0],
          quantity: item.quantity,
          unitPrice: product.price,
          unitMrp: product.mrp,
        };
      })
      .filter((x): x is OrderReceiptItem => x !== null);

    const now = new Date();
    const orderId = generateOrderId();
    const estimatedDate = new Date(now);
    estimatedDate.setDate(
      now.getDate() + (activeSlot.id === "slot-express" ? 1 : 3),
    );

    const receipt: OrderReceipt = {
      orderId,
      status: paymentState.shouldSimulateFail ? "failed" : "success",
      failureReason: paymentState.shouldSimulateFail
        ? "UPI collect request was declined by fail@upi. No amount was debited."
        : undefined,
      createdAt: now.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      estimatedDelivery: estimatedDate.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      paymentMethod: paymentState.method,
      paymentSummary: paymentState.summary,
      address: activeAddress,
      deliverySlot: activeSlot,
      items: receiptItems,
      totals,
      appliedCouponCode,
    };

    paymentTimerRef.current = window.setTimeout(() => {
      setLastOrder(receipt);
      if (receipt.status === "success") {
        clearBag();
      }
      processingLockRef.current = false;
      setIsProcessing(false);
      router.push("/success");
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader />

      <main className="mx-auto max-w-[1440px] px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-16">
        <div className="mb-6">
          <Link
            href="/bag"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-ink hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to bag</span>
          </Link>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Checkout
          </h1>
        </div>

        {!hasHydrated ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <Skeleton className="h-44 w-full rounded-2xl bg-surface" />
              <Skeleton className="h-80 w-full rounded-2xl bg-surface" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-72 w-full rounded-2xl bg-surface" />
            </div>
          </div>
        ) : bag.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-20 text-center">
            <ShoppingBag
              className="mb-3 h-10 w-10 text-muted-ink/50"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl font-bold text-ink">
              Nothing to check out
            </h2>
            <p className="mt-1.5 text-sm text-muted-ink">
              Your bag is empty. Add items from the catalogue first.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-7 text-sm font-bold text-surface hover:bg-ink/90"
            >
              Browse Drops
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-5 lg:col-span-8">
              <AddressSection />
              <DeliverySlotPicker />
              <PaymentSection
                amountPayable={totals.amountPayable}
                onValidationChange={handleValidationChange}
              />
            </div>

            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
                <h2 className="font-display text-lg font-bold text-ink">
                  Order Summary ({totals.itemCount})
                </h2>

                <ul className="mt-4 max-h-56 space-y-2.5 overflow-y-auto border-b border-border pb-4">
                  {bag.map((item) => {
                    const product = productMap.get(item.productId);
                    if (!product) return null;
                    const variant =
                      product.variants.find((v) => v.id === item.variantId) ??
                      product.variants[0];
                    return (
                      <li
                        key={`${item.productId}-${item.variantId}`}
                        className="flex items-center gap-3"
                      >
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-12 w-10 shrink-0 rounded border border-border bg-canvas object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-ink">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-muted-ink">
                            {variant?.size} × {item.quantity}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-ink tabular-nums">
                          {formatINR(product.price * item.quantity)}
                        </p>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4">
                  <PriceBreakdown
                    totals={totals}
                    appliedCouponCode={appliedCoupon?.code ?? null}
                  />
                </div>

                <Button
                  type="button"
                  disabled={!canPay}
                  onClick={handlePay}
                  className="mt-5 hidden h-12 w-full gap-2 rounded-md bg-crimson text-sm font-bold text-crimson-foreground hover:bg-crimson/90 disabled:bg-ink/25 disabled:text-ink/60 lg:inline-flex"
                >
                  {isProcessing ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Processing payment...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Pay {formatINR(totals.amountPayable)}</span>
                    </>
                  )}
                </Button>

                {!paymentState.valid && !isProcessing && (
                  <p className="mt-2.5 text-center text-[11px] font-medium text-muted-ink">
                    Complete a valid payment method to enable Pay.
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>

      {hasHydrated && bag.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
            <div className="tabular-nums">
              <p className="text-[11px] font-medium text-muted-ink">
                Amount payable
              </p>
              <p className="text-lg font-extrabold text-ink">
                {formatINR(totals.amountPayable)}
              </p>
            </div>
            <Button
              type="button"
              disabled={!canPay}
              onClick={handlePay}
              className="h-11 flex-1 gap-2 rounded-md bg-crimson px-5 text-sm font-bold text-crimson-foreground hover:bg-crimson/90 disabled:bg-ink/25 disabled:text-ink/60 sm:max-w-xs"
            >
              {isProcessing ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Pay {formatINR(totals.amountPayable)}</span>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
