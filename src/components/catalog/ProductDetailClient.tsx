"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import { formatINR } from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";
import type { Product } from "@/types/shop";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const wishlist = useShopStore((s) => s.wishlist);
  const addToBag = useShopStore((s) => s.addToBag);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);

  const isWishlisted = hasHydrated && wishlist.includes(product.id);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const activeImage = product.images[activeImageIndex] ?? product.images[0];

  const relatedProducts = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id,
  ).slice(0, 4);

  const highlightedCoupons = COUPONS.slice(0, 3);

  const handleAddToBag = () => {
    if (!selectedVariant) return;
    addToBag(product.id, selectedVariant.id, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    addToBag(product.id, selectedVariant.id, quantity);
    router.push("/checkout");
  };

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader />

      <main className="mx-auto max-w-360 px-4 pt-6 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-ink hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Catalogue</span>
          </Link>
          <span className="text-xs font-semibold text-muted-ink">
            {product.category} / {product.brand}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-6">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-surface p-6">
              <img
                src={activeImage}
                alt={`${product.brand} ${product.name}`}
                className="h-full w-full object-contain"
              />

              <span className="absolute top-4 left-4 rounded-md bg-ink px-2.5 py-1 text-xs font-bold text-surface tabular-nums">
                -{product.discountPercent}%
              </span>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={
                  isWishlisted
                    ? `Remove ${product.name} from saved`
                    : `Save ${product.name} to wishlist`
                }
                aria-pressed={isWishlisted}
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-canvas text-ink transition-colors hover:border-ink"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isWishlisted ? "fill-crimson text-crimson" : "text-ink"
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((imgUrl, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <button
                      key={`${product.id}-thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View image ${idx + 1} of ${product.name}`}
                      className={`h-20 w-20 overflow-hidden rounded-xl border bg-surface p-2 transition-colors ${
                        isActive
                          ? "border-ink ring-1 ring-ink"
                          : "border-border hover:border-ink/40"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wide text-muted-ink">
                {product.brand}
              </span>
              {product.tag && (
                <span className="rounded-full bg-crimson/10 px-2.5 py-0.5 text-xs font-bold text-crimson">
                  {product.tag}
                </span>
              )}
            </div>

            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted-ink sm:text-base">
              {product.description}
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-extrabold text-ink">
                {formatINR(product.price)}
              </span>
              <span className="text-base text-muted-ink line-through">
                {formatINR(product.mrp)}
              </span>
              <span className="rounded bg-crimson px-2 py-0.5 text-xs font-bold text-crimson-foreground">
                {product.discountPercent}% OFF
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-ink">
              Inclusive of all taxes · Free delivery above ₹999
            </p>

            <Separator className="my-6 bg-border" />

            <div>
              <p className="mb-2.5 text-xs font-semibold text-muted-ink">
                Selected Variant:{" "}
                <strong className="text-ink">{selectedVariant?.label}</strong>
              </p>
              <div
                role="radiogroup"
                aria-label={`Select variant for ${product.name}`}
                className="flex flex-wrap gap-2"
              >
                {product.variants.map((variant) => {
                  const isSelected = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs font-bold transition-colors ${
                        isSelected
                          ? "border-ink bg-ink text-surface"
                          : "border-border bg-canvas text-ink hover:border-ink/40"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-black/20"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                      <span>{variant.size}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                role="group"
                aria-label="Quantity"
                className="inline-flex h-12 w-fit items-center rounded-lg border border-border bg-canvas"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-12 w-11 items-center justify-center text-ink hover:bg-secondary"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-10 text-center text-sm font-bold text-ink tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-12 w-11 items-center justify-center text-ink hover:bg-secondary"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Button
                type="button"
                onClick={handleAddToBag}
                className={`h-12 flex-1 gap-2 rounded-lg text-sm font-bold transition-colors ${
                  justAdded
                    ? "bg-emerald-700 text-white hover:bg-emerald-700"
                    : "bg-ink text-surface hover:bg-ink/90"
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>Add to Bag</span>
                )}
              </Button>

              <Button
                type="button"
                onClick={handleBuyNow}
                className="h-12 flex-1 gap-2 rounded-lg bg-crimson text-sm font-bold text-crimson-foreground hover:bg-crimson/90"
              >
                <span>Buy Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            {justAdded && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                <span>Added {quantity} item(s) to your bag.</span>
                <Link
                  href="/bag"
                  className="font-bold underline underline-offset-4"
                >
                  View Bag →
                </Link>
              </div>
            )}

            <div className="mt-7 rounded-xl border border-border bg-canvas p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-crimson" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-ink">
                    Available Coupons
                  </h2>
                </div>
                <Link
                  href="/coupons"
                  className="text-xs font-bold text-crimson underline-offset-4 hover:underline"
                >
                  See all {COUPONS.length} offers
                </Link>
              </div>

              <div className="mt-3 space-y-2">
                {highlightedCoupons.map((coupon) => (
                  <div
                    key={coupon.code}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-dashed border-ink/40 bg-canvas px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
                          {coupon.code}
                        </span>
                        <span className="text-xs font-bold text-ink">
                          {coupon.title}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-muted-ink">
                        Min order {formatINR(coupon.minOrder)} · Expires{" "}
                        {coupon.expiry}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCoupon(coupon.code)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-border bg-canvas px-2.5 text-xs font-bold text-ink hover:bg-secondary"
                    >
                      {copiedCode === coupon.code ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 text-xs text-muted-ink sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Truck
                  className="h-4 w-4 shrink-0 text-ink"
                  aria-hidden="true"
                />
                <span>Free delivery above ₹999</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw
                  className="h-4 w-4 shrink-0 text-ink"
                  aria-hidden="true"
                />
                <span>7-day easy exchange</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-ink"
                  aria-hidden="true"
                />
                <span>COD under ₹5,000</span>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section aria-label="More in this category" className="mt-14">
            <h2 className="mb-5 font-display text-2xl font-extrabold text-ink">
              More in {product.category}
            </h2>
            <div className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
