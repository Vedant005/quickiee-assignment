# Quickiee — Easy E-Commerce Shopping

A responsive, accessible e-commerce shopping flow built with **Next.js 16 (App Router)**, **React 19**, **Zustand**, **Tailwind CSS v4**, and **shadcn/ui** — covering the full journey from product discovery to order confirmation with mocked data and payments.

---

## Tech Stack & Choices

- **Framework**: [Next.js 16.5.3](https://nextjs.org/) (App Router, Turbopack, static prerendering for all routes including `/product/[id]`)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) with `persist` middleware (`localStorage` key `quickiee-shop-v1`) so bag items, applied coupons, wishlist, saved addresses, and order receipts survive page refreshes
- **Styling & UI Primitives**: [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Base UI primitives for Dialog, Sheet, Button, Input, Separator, Skeleton) + [Lucide React](https://lucide.dev/)
- **Typography**: `Bricolage Grotesque` (editorial display), `Plus Jakarta Sans` (body & `tabular-nums` pricing), and `JetBrains Mono` (coupon codes, card inputs, order IDs) via `next/font/google`

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **pnpm** 10+ (or `npm` / `yarn`)

### Setup & Run Locally

```bash
# 1. Install dependencies
pnpm install

# 2. Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

```bash
# TypeScript check
pnpm exec tsc --noEmit

# ESLint
pnpm lint

# Production build
pnpm build
```

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                  # Screen 1: Product Listing (/)
│   ├── product/[id]/page.tsx     # Single Product Detail (/product/[id])
│   ├── bag/page.tsx              # Screen 2: Bag (/bag)
│   ├── coupons/page.tsx          # Screen 3: Coupons (/coupons)
│   ├── checkout/page.tsx         # Screen 4: Checkout & Payment (/checkout)
│   ├── success/page.tsx          # Screen 5: Payment Success & Retry (/success)
│   ├── layout.tsx                # Fonts, metadata, and global SiteFooter
│   └── globals.css               # Design tokens & focus-visible styles
├── components/
│   ├── catalog/                  # Hero, ProductCard, ProductDetailClient, Skeleton
│   ├── bag/                      # BagItemRow, PriceBreakdown
│   ├── checkout/                 # AddressSection, DeliverySlotPicker, PaymentSection
│   ├── layout/                   # SiteHeader (with responsive search & wishlist), SiteFooter
│   └── ui/                       # shadcn/ui primitives
├── data/
│   ├── products.ts               # 54 curated products across 4 categories (INR)
│   ├── coupons.ts                # 6 flat & percentage coupons with rules & terms
│   └── addresses.ts              # Saved addresses, masked cards, banks, delivery slots
├── lib/
│   ├── pricing.ts                # Pure totals, coupon evaluation, UPI/card validators
│   └── utils.ts                  # Class merging helper
├── store/
│   └── useShopStore.ts           # Persisted Zustand store + hydration guard
└── types/
    └── shop.ts                   # Shared TypeScript interfaces
```

---

## Screens & Key Flows

1. **Product Listing (`/`) & Single Product (`/product/[id]`)**
   - 54 products across `Outerwear`, `Tees & Shirts`, `Footwear`, and `Accessories` with INR pricing, struck-through MRP, discount %, and hover image swap.
   - Header search bar (inline on desktop, dedicated second row on mobile), category/price filters, sort (`Featured`, `Price: Low to High`, `Price: High to Low`, `Discount: High to Low`), mobile filter modal, and an `"Add filters"` upward scroll button when scrolled down.
   - Inline variant selection on cards, wishlist slide-over drawer, skeleton loaders, and a full single-product page with image gallery, coupons, and `Buy Now`.

2. **Bag (`/bag`)**
   - Inline variant switcher, `— qty +` stepper, `Move to wishlist`, `Remove`, and `Undo` banner.
   - Free delivery meter (`FREE` above `₹999`, otherwise `₹49` with `"Add ₹X more for free delivery"`), coupon summary, `"You're saving ₹X"` highlight, and empty bag state.

3. **Coupons (`/coupons`)**
   - 6 coupons (`FIT15`, `DROP200`, `FIRST400`, `STREET20`, `QUICK100`, `ARCHIVE10`) split into **Available** and **Unavailable** (with exact unlock shortfall).
   - `"Best offer"` badge, copy code, expandable terms, and manual code validation.

4. **Checkout & Payment (`/checkout`)**
   - Saved address selector + mocked `"Add New"` address form, delivery slot picker, and always-visible order summary (sticky desktop side rail / sticky mobile bottom bar).
   - **UPI**: App quick-picks + format validation (`fail@upi` triggers the mock failure path).
   - **Card**: Saved masked cards + new card form with 4-digit grouping, live **Visa / Mastercard / RuPay** detection, `MM/YY` expiry, and CVV validation.
   - **Net Banking**: Popular bank quick-picks + full bank dropdown.
   - **Cash on Delivery**: Available strictly for orders under `₹5,000`.
   - `Pay ₹X` stays disabled until valid and blocks double-taps during processing.

5. **Payment Success & Failure (`/success`)**
   - Animated confirmation with Order ID, amount paid, payment method, date/time, items summary, estimated delivery date, `.txt` receipt download, and `Continue Shopping` (clears bag).
   - Mock failure path (`fail@upi`) preserves the bag and lets the user retry payment.

---

## Thought Process

### Design Direction

- Built around a high-contrast, commercial streetwear & utility aesthetic (`#F6F5F2` warm alabaster canvas, `#FFFFFF` bordered cards, `#111111` ink) with a single sharp crimson accent (`#E11D48`) reserved strictly for primary CTAs, active filters, and discount badges.
- Paired `Bricolage Grotesque` for expressive display headings with `Plus Jakarta Sans` (`tabular-nums`) for legible pricing and form alignment.

### Key Decisions & Trade-Offs

- **Single Pure Pricing Engine (`src/lib/pricing.ts`)**: All screens derive MRP, product discount, coupon discount, delivery fee, and payable total from the same pure function rather than storing derived totals in state, guaranteeing numbers never drift out of sync.
- **Zustand + Hydration Guard**: Used `hasHydrated` in `onRehydrateStorage` so SSR/static prerendered HTML never mismatches `localStorage` bag/wishlist counts on initial load.
- **Curated Local Dataset + Verified Remote Images**: Kept product data deterministic in TypeScript with verified DummyJSON `.webp` URLs instead of fetching a live API on every page load—trading dynamic catalog updates for instant, reliable INR pricing, discount math, and static prerendering of all 54 product pages.
- **Native `<select>` for Dense Inline Pickers**: Used styled native `<select>` elements for sort/variant/bank dropdowns alongside `shadcn` Dialog/Sheet modals to keep mobile tap interactions fast and reliable.

### What I'd Improve With More Time

- Add unit tests (Vitest) for `calculateOrderTotals`, `evaluateCoupon`, and card/UPI validation edge cases, plus Playwright end-to-end tests across 360px and 1440px viewports.
- Add animations for improved UX.
- React native version of app
- Add URL query parameter syncing for category, price range, sort, and search so filtered catalog views are shareable.
