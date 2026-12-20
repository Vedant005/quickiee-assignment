"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  ArrowRight,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PRODUCTS } from "@/data/products";
import { formatINR } from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";

const FLOW_STEPS = [
  { path: "/", label: "Shop" },
  { path: "/bag", label: "Bag" },
  { path: "/coupons", label: "Coupons" },
  { path: "/checkout", label: "Checkout" },
  { path: "/success", label: "Receipt" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const hasHydrated = useShopStore((s) => s.hasHydrated);
  const bag = useShopStore((s) => s.bag);
  const wishlist = useShopStore((s) => s.wishlist);
  const searchQuery = useShopStore((s) => s.searchQuery);
  const setSearchQuery = useShopStore((s) => s.setSearchQuery);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addToBag = useShopStore((s) => s.addToBag);

  const itemCount = hasHydrated
    ? bag.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishlistCount = hasHydrated ? wishlist.length : 0;
  const wishlistProducts = hasHydrated
    ? PRODUCTS.filter((p) => wishlist.includes(p.id))
    : [];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/") {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-2xl"
          >
            Quickieee
          </Link>

          <nav
            aria-label="Checkout progress"
            className="hidden items-center gap-1 xl:flex"
          >
            {FLOW_STEPS.map((step, index) => {
              const isActive = pathname === step.path;
              return (
                <div key={step.path} className="flex items-center gap-1">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="px-1 text-xs text-muted-ink/60"
                    >
                      /
                    </span>
                  )}
                  <Link
                    href={step.path}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-ink text-surface"
                        : "text-muted-ink hover:bg-secondary hover:text-ink"
                    }`}
                  >
                    {step.label}
                  </Link>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search store products"
          className="relative hidden flex-1 md:block md:max-w-sm lg:max-w-md"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-ink"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search sneakers, overshirts, brands..."
            aria-label="Search products"
            className="h-10 border-border bg-canvas pr-9 pl-9 text-sm text-ink placeholder:text-muted-ink"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-ink hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          <Sheet>
            <SheetTrigger
              className="relative inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-3 text-ink transition-colors hover:bg-secondary"
              aria-label={`Open saved wishlist (${wishlistCount} items)`}
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span className="hidden text-xs font-semibold sm:inline">
                Saved
              </span>
              {wishlistCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-bold text-surface tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-full flex-col bg-surface sm:max-w-md"
            >
              <SheetHeader className="border-b border-border pb-4">
                <SheetTitle className="font-display text-lg font-bold text-ink">
                  Saved Items ({wishlistCount})
                </SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto py-4">
                {wishlistProducts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Heart
                      className="mb-3 h-10 w-10 text-muted-ink/40"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-ink">
                      No saved items yet
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-muted-ink">
                      Tap the heart on any product card to save it for later.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {wishlistProducts.map((product) => {
                      const defaultVariant = product.variants[0];
                      return (
                        <li
                          key={product.id}
                          className="flex gap-3 rounded-lg border border-border bg-canvas/50 p-3"
                        >
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-20 w-16 shrink-0 rounded-md border border-border bg-surface object-cover"
                          />
                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <p className="text-[11px] font-semibold text-muted-ink">
                                {product.brand}
                              </p>
                              <p className="truncate text-sm font-semibold text-ink">
                                {product.name}
                              </p>
                              <p className="mt-0.5 text-sm font-bold text-ink tabular-nums">
                                {formatINR(product.price)}
                              </p>
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                              <Button
                                size="xs"
                                onClick={() => {
                                  if (defaultVariant) {
                                    addToBag(product.id, defaultVariant.id, 1);
                                  }
                                }}
                                className="h-8 bg-ink px-3 text-xs font-semibold text-surface hover:bg-ink/90"
                              >
                                Move to Bag
                              </Button>
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() => toggleWishlist(product.id)}
                                aria-label={`Remove ${product.name} from saved`}
                                className="h-8 px-2 text-muted-ink hover:text-crimson"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link
            href="/bag"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-3.5 text-xs font-semibold text-surface transition-colors hover:bg-ink/90 sm:px-4"
            aria-label={`View shopping bag (${itemCount} items)`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bag</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                itemCount > 0
                  ? "bg-crimson text-crimson-foreground"
                  : "bg-surface/20 text-surface"
              }`}
            >
              {itemCount}
            </span>
            {itemCount > 0 && (
              <ArrowRight
                className="hidden h-3.5 w-3.5 sm:inline"
                aria-hidden="true"
              />
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-border px-4 py-2.5 md:hidden">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search store products on mobile"
          className="relative"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-ink"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search sneakers, overshirts, brands..."
            aria-label="Search products"
            className="h-10 border-border bg-canvas pr-9 pl-9 text-sm text-ink placeholder:text-muted-ink"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-ink hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </form>
      </div>
    </header>
  );
}
