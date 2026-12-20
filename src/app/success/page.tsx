"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  Check,
  Download,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR } from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";

export default function SuccessPage() {
  const router = useRouter();
  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const lastOrder = useShopStore((s) => s.lastOrder);
  const clearBag = useShopStore((s) => s.clearBag);
  const setLastOrder = useShopStore((s) => s.setLastOrder);

  const handleContinueShopping = () => {
    clearBag();
    setLastOrder(null);
    router.push("/");
  };

  const handleDownloadReceipt = () => {
    if (!lastOrder) return;
    const lines = [
      "Quickiee — ORDER RECEIPT",
      `Order ID: ${lastOrder.orderId}`,
      `Date: ${lastOrder.createdAt}`,
      `Payment Method: ${lastOrder.paymentSummary}`,
      `Estimated Delivery: ${lastOrder.estimatedDelivery} (${lastOrder.deliverySlot.label})`,
      "",
      "DELIVER TO:",
      `${lastOrder.address.fullName} (${lastOrder.address.phone})`,
      `${lastOrder.address.line1}${lastOrder.address.line2 ? `, ${lastOrder.address.line2}` : ""}`,
      `${lastOrder.address.city}, ${lastOrder.address.state} - ${lastOrder.address.pincode}`,
      "",
      "ITEMS:",
      ...lastOrder.items.map(
        (item) =>
          `- ${item.brand} ${item.name} (${item.variantLabel}) x${item.quantity}: ${formatINR(item.unitPrice * item.quantity)}`,
      ),
      "",
      `Total MRP: ${formatINR(lastOrder.totals.totalMrp)}`,
      `Product Discount: -${formatINR(lastOrder.totals.productDiscount)}`,
      ...(lastOrder.totals.couponDiscount > 0
        ? [
            `Coupon (${lastOrder.appliedCouponCode}): -${formatINR(lastOrder.totals.couponDiscount)}`,
          ]
        : []),
      `Delivery Fee: ${lastOrder.totals.deliveryFee === 0 ? "FREE" : formatINR(lastOrder.totals.deliveryFee)}`,
      `Amount Paid: ${formatINR(lastOrder.totals.amountPayable)}`,
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        {!hasHydrated ? (
          <Skeleton className="h-96 w-full rounded-2xl bg-surface" />
        ) : !lastOrder ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center">
            <h1 className="font-display text-2xl font-bold text-ink">
              No recent order found
            </h1>
            <p className="mt-2 text-sm text-muted-ink">
              Start shopping from the catalogue to place an order.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-surface hover:bg-ink/90"
            >
              <span>Go to Catalogue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : lastOrder.status === "failed" ? (
          <section
            aria-label="Payment failed"
            className="rounded-2xl border border-crimson/40 bg-surface p-6 text-center sm:p-10"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-crimson/10 text-crimson">
              <AlertTriangle className="h-8 w-8" aria-hidden="true" />
            </div>

            <h1 className="mt-5 font-display text-3xl font-extrabold text-ink">
              Payment Failed
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-ink">
              {lastOrder.failureReason ??
                "Your payment could not be processed. Your bag items are safe."}
            </p>

            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-border bg-canvas p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-muted-ink">Attempted Method</span>
                <span className="font-bold text-ink">
                  {lastOrder.paymentSummary}
                </span>
              </div>
              <div className="mt-2 flex justify-between tabular-nums">
                <span className="text-muted-ink">Amount</span>
                <span className="font-bold text-ink">
                  {formatINR(lastOrder.totals.amountPayable)}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/checkout"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-crimson px-6 text-sm font-bold text-crimson-foreground hover:bg-crimson/90"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retry Payment</span>
              </Link>
              <Link
                href="/bag"
                className="inline-flex h-11 items-center rounded-md border border-border bg-canvas px-5 text-sm font-bold text-ink hover:bg-secondary"
              >
                Back to Bag
              </Link>
            </div>
          </section>
        ) : (
          <section
            aria-label="Order confirmed"
            className="rounded-2xl border border-border bg-surface p-6 sm:p-10"
          >
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white animate-in zoom-in-75 duration-300">
                <Check className="h-8 w-8 stroke-[2.75]" aria-hidden="true" />
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Order Placed
              </h1>
              <p className="mt-2 text-sm text-muted-ink">
                Thank you,{" "}
                <strong className="text-ink">
                  {lastOrder.address.fullName}
                </strong>
                . Your order is confirmed and being packed.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 rounded-xl border border-border bg-canvas p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold text-muted-ink">
                  Order ID
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                  {lastOrder.orderId}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted-ink">
                  Amount Paid
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-ink tabular-nums">
                  {formatINR(lastOrder.totals.amountPayable)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted-ink">
                  Payment Method
                </p>
                <p className="mt-0.5 text-xs font-bold text-ink sm:text-sm">
                  {lastOrder.paymentSummary}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted-ink">
                  Date & Time
                </p>
                <p className="mt-0.5 text-xs font-bold text-ink sm:text-sm">
                  {lastOrder.createdAt}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-canvas p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-ink">
                  <CalendarCheck
                    className="h-4 w-4 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Estimated Delivery</span>
                </div>
                <p className="mt-1.5 text-sm font-extrabold text-ink">
                  {lastOrder.estimatedDelivery}
                </p>
                <p className="mt-0.5 text-xs text-muted-ink">
                  {lastOrder.deliverySlot.label} (
                  {lastOrder.deliverySlot.window})
                </p>
              </div>

              <div className="rounded-xl border border-border bg-canvas p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-ink">
                  <MapPin className="h-4 w-4 text-crimson" aria-hidden="true" />
                  <span>Delivering To ({lastOrder.address.label})</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-ink">
                  {lastOrder.address.line1}
                  {lastOrder.address.line2
                    ? `, ${lastOrder.address.line2}`
                    : ""}
                  , {lastOrder.address.city} – {lastOrder.address.pincode}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-base font-bold text-ink">
                Items Summary ({lastOrder.totals.itemCount})
              </h2>
              <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-canvas">
                {lastOrder.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${idx}`}
                    className="flex items-center gap-3 p-3.5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-12 shrink-0 rounded border border-border bg-surface object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-muted-ink">
                        {item.brand}
                      </p>
                      <p className="truncate text-sm font-bold text-ink">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-ink">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-ink tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <Separator className="my-6 bg-border" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadReceipt}
                className="h-11 gap-2 border-border bg-canvas px-4 text-xs font-bold text-ink hover:bg-secondary"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Receipt</span>
              </Button>

              <Button
                type="button"
                onClick={handleContinueShopping}
                className="h-11 gap-2 rounded-full bg-ink px-7 text-sm font-bold text-surface hover:bg-ink/90"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
