"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Truck, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/data/products";
import { formatINR } from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";
import type { ProductCategory } from "@/types/shop";

interface HeroProps {
  onSelectCategory: (category: ProductCategory | "All") => void;
  onJumpToGrid: () => void;
}

export function BentoHero({ onSelectCategory, onJumpToGrid }: HeroProps) {
  const addToBag = useShopStore((s) => s.addToBag);
  const spotlight = PRODUCTS[1];
  const spotlightVariant = spotlight.variants[1] ?? spotlight.variants[0];

  return (
    <section
      aria-label="Featured seasonal drop"
      className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-normal text-ink sm:text-5xl xl:text-6xl">
              Utility Drop.
              <br />
              Up to 42% Off.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-ink sm:text-base">
              Heavyweight overshirts, court sneakers, and everyday carry built
              for daily rotation. Pick your variant directly on any card and
              stack a coupon at checkout.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              onClick={onJumpToGrid}
              className="h-11 gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-surface hover:bg-ink/90"
            >
              <span>Shop All {PRODUCTS.length} Drops</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                onSelectCategory("Footwear");
                onJumpToGrid();
              }}
              className="h-11 gap-1.5 rounded-full border-border bg-canvas px-5 text-sm font-semibold text-ink hover:bg-secondary"
            >
              <span>Sneakers</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-xs font-medium text-muted-ink">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
              Free delivery above ₹999 (otherwise ₹49)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              Code{" "}
              <span className="font-mono font-semibold text-ink">
                FIT15
              </span>{" "}
              for 15% off up to ₹300
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-md bg-crimson px-2.5 py-1 text-xs font-bold text-crimson-foreground">
                {spotlight.discountPercent}% OFF
              </span>
              <h2 className="mt-2.5 font-display text-xl font-bold text-ink sm:text-2xl">
                <Link
                  href={`/product/${spotlight.id}`}
                  className="hover:text-crimson transition-colors"
                >
                  {spotlight.name}
                </Link>
              </h2>
              <p className="text-xs font-medium text-muted-ink">
                {spotlight.brand} · {spotlight.category}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-xl font-extrabold text-ink">
                {formatINR(spotlight.price)}
              </p>
              <p className="text-xs text-muted-ink line-through">
                {formatINR(spotlight.mrp)}
              </p>
            </div>
          </div>

          <Link
            href={`/product/${spotlight.id}`}
            className="my-4 flex items-center justify-center overflow-hidden rounded-xl border border-border bg-canvas p-4 transition-colors hover:border-ink/40"
          >
            <img
              src={spotlight.images[0]}
              alt={spotlight.name}
              className="h-44 w-full object-contain sm:h-52"
            />
          </Link>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-ink">
              Variant:{" "}
              <strong className="text-ink">{spotlightVariant.label}</strong>
            </span>
            <Button
              onClick={() => addToBag(spotlight.id, spotlightVariant.id, 1)}
              className="h-10 rounded-full bg-crimson px-5 text-xs font-bold text-crimson-foreground hover:bg-crimson/90"
            >
              Quick Add
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
