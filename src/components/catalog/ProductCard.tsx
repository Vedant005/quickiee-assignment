"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";
import type { Product } from "@/types/shop";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? "",
  );
  const [isHovered, setIsHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const wishlist = useShopStore((s) => s.wishlist);
  const bag = useShopStore((s) => s.bag);
  const addToBag = useShopStore((s) => s.addToBag);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);

  const isWishlisted = hasHydrated && wishlist.includes(product.id);
  const inBagQty = hasHydrated
    ? bag
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] ?? product.images[0];
  const displayImage = isHovered ? secondaryImage : primaryImage;

  const handleAdd = () => {
    if (!selectedVariant) return;
    addToBag(product.id, selectedVariant.id, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-ink/40 sm:p-4"
    >
      <div>
        <div className="relative aspect-4/4 w-full overflow-hidden rounded-lg border border-border bg-canvas">
          <Link
            href={`/product/${product.id}`}
            className="block h-full w-full"
            aria-label={`View ${product.brand} ${product.name}`}
          >
            <img
              src={displayImage}
              alt={`${product.brand} ${product.name}`}
              loading="lazy"
              className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          <span className="absolute top-2.5 left-2.5 rounded bg-ink px-2 py-0.5 text-[11px] font-bold text-surface tabular-nums">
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
            className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:border-ink"
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted ? "fill-crimson text-crimson" : "text-ink"
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold tracking-wide text-muted-ink">
              {product.brand}
            </p>
            {product.tag && (
              <span className="text-[11px] font-semibold text-crimson">
                {product.tag}
              </span>
            )}
          </div>

          <h3 className="mt-1 line-clamp-1 text-sm font-bold text-ink sm:text-base">
            <Link
              href={`/product/${product.id}`}
              className="hover:text-crimson transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-2 tabular-nums">
            <span className="text-base font-extrabold text-ink sm:text-lg">
              {formatINR(product.price)}
            </span>
            <span className="text-xs text-muted-ink line-through">
              {formatINR(product.mrp)}
            </span>
            <span className="text-xs font-bold text-crimson">
              {product.discountPercent}% off
            </span>
          </div>
        </div>

        <div className="mt-3.5">
          <p className="mb-1.5 text-[11px] font-medium text-muted-ink">
            Variant:{" "}
            <span className="font-semibold text-ink">
              {selectedVariant?.label}
            </span>
          </p>
          <div
            role="radiogroup"
            aria-label={`Select variant for ${product.name}`}
            className="flex flex-wrap gap-1.5"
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
                  className={`inline-flex h-8 min-w-9 items-center justify-center gap-1.5 rounded-md border px-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "border-ink bg-ink text-surface"
                      : "border-border bg-canvas text-ink hover:border-ink/50"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: variant.colorHex }}
                  />
                  <span>{variant.size}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Button
          onClick={handleAdd}
          className={`h-10 flex-1 gap-1.5 rounded-md text-xs font-bold transition-colors ${
            justAdded
              ? "bg-crimson text-crimson-foreground hover:bg-crimson"
              : "bg-ink text-surface hover:bg-ink/90"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add to Bag</span>
            </>
          )}
        </Button>

        {inBagQty > 0 && (
          <Link
            href="/bag"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-canvas px-3 text-xs font-bold text-ink transition-colors hover:bg-secondary tabular-nums"
          >
            Bag ({inBagQty})
          </Link>
        )}
      </div>
    </article>
  );
}
