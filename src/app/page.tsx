"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  PackageSearch,
  SlidersHorizontal,
} from "lucide-react";
import { BentoHero } from "@/components/catalog/Hero";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductSkeleton } from "@/components/catalog/ProductSkeleton";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PRODUCTS } from "@/data/products";
import { useShopStore } from "@/store/useShopStore";
import type { ProductCategory } from "@/types/shop";

type SortOption = "featured" | "price-asc" | "price-desc" | "discount-desc";
type PriceFilter = "all" | "under-1500" | "1500-3000" | "above-3000";

const CATEGORIES: Array<ProductCategory | "All"> = [
  "All",
  "Outerwear",
  "Tees & Shirts",
  "Footwear",
  "Accessories",
];

const PRICE_FILTERS: Array<{ id: PriceFilter; label: string }> = [
  { id: "all", label: "All Prices" },
  { id: "under-1500", label: "Under ₹1,500" },
  { id: "1500-3000", label: "₹1,500 – ₹3,000" },
  { id: "above-3000", label: "Above ₹3,000" },
];

export default function ProductListingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const searchQuery = useShopStore((s) => s.searchQuery);
  const setSearchQuery = useShopStore((s) => s.setSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "All"
  >("All");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showBackToFilters, setShowBackToFilters] = useState(false);

  const gridRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const target = controlsRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBackToFilters(
          !entry.isIntersecting && entry.boundingClientRect.top < 0
        );
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      if (selectedCategory !== "All" && product.category !== selectedCategory) {
        return false;
      }

      if (priceFilter === "under-1500" && product.price >= 1500) return false;
      if (
        priceFilter === "1500-3000" &&
        (product.price < 1500 || product.price > 3000)
      ) {
        return false;
      }
      if (priceFilter === "above-3000" && product.price <= 3000) return false;

      if (query) {
        const matchesText =
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query);
        if (!matchesText) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "discount-desc")
        return b.discountPercent - a.discountPercent;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [searchQuery, selectedCategory, priceFilter, sortBy]);

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (priceFilter !== "all" ? 1 : 0) +
    (sortBy !== "featured" ? 1 : 0);

  const hasActiveFilters =
    searchQuery.trim() !== "" || activeFilterCount > 0;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setPriceFilter("all");
    setSortBy("featured");
  };

  const jumpToGrid = () => {
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader />

      <main className="pb-16">
        <BentoHero
          onSelectCategory={setSelectedCategory}
          onJumpToGrid={jumpToGrid}
        />

        <section
          ref={gridRef}
          aria-label="Product catalogue"
          className="mx-auto mt-8 max-w-[1440px] px-4 sm:px-6 lg:px-8"
        >
          <div ref={controlsRef}>
            {/* Mobile Compact Filter Modal Trigger */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5 lg:hidden">
              <div className="flex items-center gap-3 text-xs font-medium text-muted-ink tabular-nums">
                <span>
                  Showing{" "}
                  <strong className="text-ink">{filteredProducts.length}</strong>{" "}
                  of {PRODUCTS.length} items
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-bold text-crimson underline-offset-4 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => setMobileFiltersOpen(true)}
                className="h-10 shrink-0 gap-2 border-border bg-canvas px-4 text-xs font-bold text-ink hover:bg-secondary"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson px-1.5 text-[11px] font-bold text-crimson-foreground tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>

            {/* Desktop Filter Bar */}
            <div className="hidden rounded-2xl border border-border bg-surface p-5 lg:block">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Product categories"
                  className="flex flex-wrap gap-2"
                >
                  {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedCategory(category)}
                        className={`h-9 rounded-full border px-4 text-xs font-bold transition-colors ${
                          isActive
                            ? "border-crimson bg-crimson text-crimson-foreground"
                            : "border-border bg-canvas text-ink hover:border-ink/40"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-ink">
                    <SlidersHorizontal
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Price:</span>
                  </div>
                  <select
                    aria-label="Filter by price range"
                    value={priceFilter}
                    onChange={(e) =>
                      setPriceFilter(e.target.value as PriceFilter)
                    }
                    className="h-10 rounded-md border border-border bg-canvas px-3 text-xs font-semibold text-ink"
                  >
                    {PRICE_FILTERS.map((pf) => (
                      <option key={pf.id} value={pf.id}>
                        {pf.label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-10 rounded-md border border-border bg-canvas px-3 text-xs font-semibold text-ink"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="discount-desc">Discount: High to Low</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-muted-ink tabular-nums">
                <span>
                  Showing{" "}
                  <strong className="text-ink">
                    {filteredProducts.length}
                  </strong>{" "}
                  of {PRODUCTS.length} items
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-bold text-crimson underline-offset-4 hover:underline"
                  >
                    Reset all filters
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Filters Modal */}
          <Dialog
            open={mobileFiltersOpen}
            onOpenChange={setMobileFiltersOpen}
          >
            <DialogContent className="max-h-[85vh] overflow-y-auto bg-surface p-5 sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-bold text-ink">
                  Filter & Sort
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 py-2">
                <div>
                  <p className="mb-2 text-xs font-bold text-ink">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((category) => {
                      const isActive = selectedCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setSelectedCategory(category)}
                          className={`h-9 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                            isActive
                              ? "border-crimson bg-crimson text-crimson-foreground"
                              : "border-border bg-canvas text-ink"
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold text-ink">Price Range</p>
                  <div className="flex flex-wrap gap-2">
                    {PRICE_FILTERS.map((pf) => {
                      const isActive = priceFilter === pf.id;
                      return (
                        <button
                          key={pf.id}
                          type="button"
                          onClick={() => setPriceFilter(pf.id)}
                          className={`h-9 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                            isActive
                              ? "border-ink bg-ink text-surface"
                              : "border-border bg-canvas text-ink"
                          }`}
                        >
                          {pf.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="mobile-sort-select"
                    className="mb-2 block text-xs font-bold text-ink"
                  >
                    Sort By
                  </label>
                  <select
                    id="mobile-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-10 w-full rounded-md border border-border bg-canvas px-3 text-xs font-semibold text-ink"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="discount-desc">Discount: High to Low</option>
                  </select>
                </div>
              </div>

              <DialogFooter className="flex-row gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  className="h-10 flex-1 border-border bg-canvas text-xs font-bold text-ink"
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="h-10 flex-1 bg-ink text-xs font-bold text-surface hover:bg-ink/90"
                >
                  Show {filteredProducts.length} items
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {isLoading ? (
            <div
              aria-label="Loading products"
              className="mt-6 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-20 text-center">
              <PackageSearch
                className="mb-3 h-10 w-10 text-muted-ink/50"
                aria-hidden="true"
              />
              <h2 className="font-display text-xl font-bold text-ink">
                No matching products found
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-muted-ink">
                Try clearing your search query or switching to a broader price
                range and category.
              </p>
              <Button
                onClick={resetFilters}
                className="mt-5 h-10 rounded-full bg-ink px-6 text-xs font-bold text-surface hover:bg-ink/90"
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Floating "Add filters" Scroll-Up Notification Button (Mobile + Desktop) */}
      {showBackToFilters && (
        <button
          type="button"
          onClick={jumpToGrid}
          aria-label="Scroll up to add filters"
          className="fixed top-[7.5rem] left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-ink bg-ink px-4 py-2 text-xs font-bold text-surface shadow-md transition-transform hover:-translate-y-0.5 md:top-20"
        >
          <ArrowUp className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          <span>Add filters</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson px-1.5 text-[11px] font-bold text-crimson-foreground tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
