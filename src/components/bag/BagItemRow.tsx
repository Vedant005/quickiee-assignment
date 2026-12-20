"use client";

import { Heart, Minus, Plus, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";
import type { BagItem, Product } from "@/types/shop";

interface BagItemRowProps {
  item: BagItem;
  product: Product;
}

export function BagItemRow({ item, product }: BagItemRowProps) {
  const updateQty = useShopStore((s) => s.updateQty);
  const changeVariant = useShopStore((s) => s.changeVariant);
  const removeFromBag = useShopStore((s) => s.removeFromBag);
  const moveToWishlist = useShopStore((s) => s.moveToWishlist);

  const activeVariant =
    product.variants.find((v) => v.id === item.variantId) ??
    product.variants[0];

  const lineTotal = product.price * item.quantity;
  const lineMrp = product.mrp * item.quantity;

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-start">
      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-canvas sm:h-32 sm:w-28">
        <img
          src={product.images[0]}
          alt={`${product.brand} ${product.name}`}
          className="h-full w-full object-contain p-2"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wide text-muted-ink">
              {product.brand}
            </p>
            <h2 className="truncate text-base font-bold text-ink">
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs text-muted-ink">
              Selected:{" "}
              <span className="font-semibold text-ink">
                {activeVariant?.label}
              </span>
            </p>
          </div>

          <div className="text-left tabular-nums sm:text-right">
            <p className="text-base font-extrabold text-ink">
              {formatINR(lineTotal)}
            </p>
            <div className="flex items-center gap-1.5 sm:justify-end">
              <span className="text-xs text-muted-ink line-through">
                {formatINR(lineMrp)}
              </span>
              <span className="text-xs font-bold text-crimson">
                {product.discountPercent}% off
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={`variant-${product.id}-${item.variantId}`}
              className="text-xs font-semibold text-muted-ink"
            >
              Variant
            </label>
            <select
              id={`variant-${product.id}-${item.variantId}`}
              value={item.variantId}
              onChange={(e) =>
                changeVariant(product.id, item.variantId, e.target.value)
              }
              className="h-9 rounded-md border border-border bg-canvas px-2.5 text-xs font-semibold text-ink"
            >
              {product.variants.map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={`Quantity for ${product.name}`}
              className="inline-flex h-9 items-center rounded-md border border-border bg-canvas"
            >
              <button
                type="button"
                onClick={() =>
                  updateQty(product.id, item.variantId, item.quantity - 1)
                }
                aria-label={`Decrease quantity of ${product.name}`}
                className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-secondary"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-8 text-center text-xs font-bold text-ink tabular-nums">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateQty(product.id, item.variantId, item.quantity + 1)
                }
                disabled={item.quantity >= 10}
                aria-label={`Increase quantity of ${product.name}`}
                className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-secondary disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => moveToWishlist(product.id, item.variantId)}
            className="inline-flex min-h-8 items-center gap-1.5 text-muted-ink transition-colors hover:text-ink"
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Move to wishlist</span>
          </button>

          <button
            type="button"
            onClick={() => removeFromBag(product.id, item.variantId)}
            className="inline-flex min-h-8 items-center gap-1.5 text-muted-ink transition-colors hover:text-crimson"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}
