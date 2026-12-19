import type { Product } from '@/types/shop';

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    brand: 'LETTEREIGHT',
    name: 'Checkered Utility Overshirt',
    category: 'Outerwear',
    description:
      'Heavyweight brushed cotton overshirt with dual chest pockets and relaxed boxy drape.',
    price: 2199,
    mrp: 3499,
    discountPercent: 37,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp',
    ],
    featured: true,
    tag: 'Best Seller',
    variants: [
      { id: 'v1-s', label: 'S / Slate Check', size: 'S', colorName: 'Slate Check', colorHex: '#1E293B', inStock: true },
      { id: 'v1-m', label: 'M / Slate Check', size: 'M', colorName: 'Slate Check', colorHex: '#1E293B', inStock: true },
      { id: 'v1-l', label: 'L / Slate Check', size: 'L', colorName: 'Slate Check', colorHex: '#1E293B', inStock: true },
      { id: 'v1-xl', label: 'XL / Charcoal', size: 'XL', colorName: 'Charcoal', colorHex: '#111111', inStock: true },
    ],
  },
  {
    id: 'prod-2',
    brand: 'COURT ARCHIVE',
    name: 'High-Top Crimson Court',
    category: 'Footwear',
    description:
      'Full-grain leather high-top sneaker with padded ankle collar and tonal cupsole traction.',
    price: 4499,
    mrp: 6999,
    discountPercent: 36,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/2.webp',
    ],
    featured: true,
    tag: 'Limited Drop',
    variants: [
      { id: 'v2-7', label: 'UK 7 / Bred', size: 'UK 7', colorName: 'Bred', colorHex: '#E11D48', inStock: true },
      { id: 'v2-8', label: 'UK 8 / Bred', size: 'UK 8', colorName: 'Bred', colorHex: '#E11D48', inStock: true },
      { id: 'v2-9', label: 'UK 9 / Bred', size: 'UK 9', colorName: 'Bred', colorHex: '#E11D48', inStock: true },
      { id: 'v2-10', label: 'UK 10 / Obsidian', size: 'UK 10', colorName: 'Obsidian', colorHex: '#111111', inStock: true },
    ],
  },
  {
    id: 'prod-3',
    brand: 'STYLEHIVE',
    name: 'Boxy Graphic Street Tee',
    category: 'Tees & Shirts',
    description:
      '240 GSM combed cotton jersey with dropped shoulders and high-density chest print.',
    price: 799,
    mrp: 1299,
    discountPercent: 38,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/2.webp',
    ],
    featured: true,
    tag: 'Under ₹999',
    variants: [
      { id: 'v3-s', label: 'S / Pitch Black', size: 'S', colorName: 'Pitch Black', colorHex: '#111111', inStock: true },
      { id: 'v3-m', label: 'M / Pitch Black', size: 'M', colorName: 'Pitch Black', colorHex: '#111111', inStock: true },
      { id: 'v3-l', label: 'L / Pitch Black', size: 'L', colorName: 'Pitch Black', colorHex: '#111111', inStock: true },
    ],
  },
  {
    id: 'prod-4',
    brand: 'VELOCITY',
    name: 'Future Rider Street Runner',
    category: 'Footwear',
    description:
      'Retro-futuristic suede and ripstop mesh runner engineered with shock-absorbing midsole foam.',
    price: 3499,
    mrp: 5499,
    discountPercent: 36,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/2.webp',
    ],
    featured: true,
    tag: 'New Drop',
    variants: [
      { id: 'v4-7', label: 'UK 7 / Cobalt', size: 'UK 7', colorName: 'Cobalt', colorHex: '#2563EB', inStock: true },
      { id: 'v4-8', label: 'UK 8 / Cobalt', size: 'UK 8', colorName: 'Cobalt', colorHex: '#2563EB', inStock: true },
      { id: 'v4-9', label: 'UK 9 / Sand', size: 'UK 9', colorName: 'Sand', colorHex: '#D6C7B2', inStock: true },
    ],
  },
  {
    id: 'prod-5',
    brand: 'LETTEREIGHT',
    name: 'Heritage Tartan Flannel',
    category: 'Outerwear',
    description:
      'Yarn-dyed flannel shacket cut for effortless layering over heavyweight tees.',
    price: 1899,
    mrp: 2999,
    discountPercent: 37,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/2.webp',
    ],
    variants: [
      { id: 'v5-s', label: 'S / Rust Plaid', size: 'S', colorName: 'Rust Plaid', colorHex: '#9A3412', inStock: true },
      { id: 'v5-m', label: 'M / Rust Plaid', size: 'M', colorName: 'Rust Plaid', colorHex: '#9A3412', inStock: true },
      { id: 'v5-l', label: 'L / Rust Plaid', size: 'L', colorName: 'Rust Plaid', colorHex: '#9A3412', inStock: true },
      { id: 'v5-xl', label: 'XL / Rust Plaid', size: 'XL', colorName: 'Rust Plaid', colorHex: '#9A3412', inStock: true },
    ],
  },
  {
    id: 'prod-6',
    brand: 'STYLEHIVE',
    name: 'Camp Collar Resort Shirt',
    category: 'Tees & Shirts',
    description:
      'Breathable textured weave short-sleeve shirt with corozo buttons and straight hem.',
    price: 1199,
    mrp: 1799,
    discountPercent: 33,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/2.webp',
    ],
    variants: [
      { id: 'v6-m', label: 'M / Chalk', size: 'M', colorName: 'Chalk', colorHex: '#E7E5E4', inStock: true },
      { id: 'v6-l', label: 'L / Chalk', size: 'L', colorName: 'Chalk', colorHex: '#E7E5E4', inStock: true },
      { id: 'v6-xl', label: 'XL / Navy', size: 'XL', colorName: 'Navy', colorHex: '#1E3A5F', inStock: true },
    ],
  },
  {
    id: 'prod-7',
    brand: 'COURT ARCHIVE',
    name: 'Off-White & Crimson Low',
    category: 'Footwear',
    description:
      'Everyday low-profile court sneaker with contrast crimson heel tab and stitched midsole.',
    price: 2999,
    mrp: 4599,
    discountPercent: 35,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/2.webp',
    ],
    featured: true,
    variants: [
      { id: 'v7-7', label: 'UK 7 / Chalk Red', size: 'UK 7', colorName: 'Chalk Red', colorHex: '#E11D48', inStock: true },
      { id: 'v7-8', label: 'UK 8 / Chalk Red', size: 'UK 8', colorName: 'Chalk Red', colorHex: '#E11D48', inStock: true },
      { id: 'v7-9', label: 'UK 9 / Chalk Red', size: 'UK 9', colorName: 'Chalk Red', colorHex: '#E11D48', inStock: true },
    ],
  },
  {
    id: 'prod-8',
    brand: 'VELOCITY',
    name: 'Turf Utility Cleat',
    category: 'Footwear',
    description:
      'Lightweight synthetic upper with aggressive molded traction lugs for turf and street.',
    price: 2699,
    mrp: 3999,
    discountPercent: 33,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/2.webp',
    ],
    variants: [
      { id: 'v8-8', label: 'UK 8 / Volt Black', size: 'UK 8', colorName: 'Volt Black', colorHex: '#18181B', inStock: true },
      { id: 'v8-9', label: 'UK 9 / Volt Black', size: 'UK 9', colorName: 'Volt Black', colorHex: '#18181B', inStock: true },
      { id: 'v8-10', label: 'UK 10 / Volt Black', size: 'UK 10', colorName: 'Volt Black', colorHex: '#18181B', inStock: true },
    ],
  },
  {
    id: 'prod-9',
    brand: 'MONO OPTICS',
    name: 'Acetate Frame Sunglasses',
    category: 'Accessories',
    description:
      'Hand-finished matte acetate frame with UV400 polarized dark lenses and five-barrel hinges.',
    price: 699,
    mrp: 1199,
    discountPercent: 42,
    images: [
      'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp',
      'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/2.webp',
    ],
    tag: '42% Off',
    variants: [
      { id: 'v9-os-blk', label: 'One Size / Matte Black', size: 'OS', colorName: 'Matte Black', colorHex: '#111111', inStock: true },
      { id: 'v9-os-trt', label: 'One Size / Tortoise', size: 'OS', colorName: 'Tortoise', colorHex: '#78350F', inStock: true },
    ],
  },
  {
    id: 'prod-10',
    brand: 'MONO OPTICS',
    name: 'Classic Aviator Shades',
    category: 'Accessories',
    description:
      'Lightweight brushed alloy frame with anti-reflective green-tint mineral lenses.',
    price: 899,
    mrp: 1499,
    discountPercent: 40,
    images: [
      'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/1.webp',
      'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/2.webp',
    ],
    variants: [
      { id: 'v10-os-gld', label: 'One Size / Brushed Gold', size: 'OS', colorName: 'Brushed Gold', colorHex: '#B45309', inStock: true },
      { id: 'v10-os-gun', label: 'One Size / Gunmetal', size: 'OS', colorName: 'Gunmetal', colorHex: '#3F3F46', inStock: true },
    ],
  },
  {
    id: 'prod-11',
    brand: 'KINETIC TIME',
    name: 'Chrono Leather Field Watch',
    category: 'Accessories',
    description:
      '40mm brushed steel case with vegetable-tanned leather strap and sapphire crystal.',
    price: 3899,
    mrp: 5999,
    discountPercent: 35,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/2.webp',
    ],
    variants: [
      { id: 'v11-40-brn', label: '40mm / Saddle Brown', size: '40mm', colorName: 'Saddle Brown', colorHex: '#7C2D12', inStock: true },
      { id: 'v11-40-blk', label: '40mm / Onyx Strap', size: '40mm', colorName: 'Onyx', colorHex: '#111111', inStock: true },
    ],
  },
  {
    id: 'prod-12',
    brand: 'KINETIC TIME',
    name: 'Noir Dress Chronograph',
    category: 'Accessories',
    description:
      'Minimalist black dial timepiece with date aperture and water-resistant 5ATM casing.',
    price: 4999,
    mrp: 7999,
    discountPercent: 38,
    images: [
      'https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/2.webp',
    ],
    variants: [
      { id: 'v12-39-blk', label: '39mm / Noir Dial', size: '39mm', colorName: 'Noir Dial', colorHex: '#09090B', inStock: true },
      { id: 'v12-41-slv', label: '41mm / Silver Dial', size: '41mm', colorName: 'Silver', colorHex: '#A1A1AA', inStock: true },
    ],
  },
  {
    id: 'prod-13',
    brand: 'NOMAD PACKS',
    name: 'Structured Daypack',
    category: 'Accessories',
    description:
      'Weather-resistant faux-leather commuter backpack with 15-inch padded laptop sleeve.',
    price: 1699,
    mrp: 2499,
    discountPercent: 32,
    images: [
      'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp',
      'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/2.webp',
    ],
    variants: [
      { id: 'v13-18l-wht', label: '18L / Bone White', size: '18L', colorName: 'Bone White', colorHex: '#F5F5F4', inStock: true },
      { id: 'v13-18l-blk', label: '18L / Matte Black', size: '18L', colorName: 'Matte Black', colorHex: '#18181B', inStock: true },
    ],
  },
  {
    id: 'prod-14',
    brand: 'NOMAD PACKS',
    name: 'Everyday Utility Crossbody',
    category: 'Accessories',
    description:
      'Compact structured shoulder bag with quick-release buckle and internal zip organizer.',
    price: 1399,
    mrp: 1999,
    discountPercent: 30,
    images: [
      'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women\'s-leather-bag/1.webp',
      'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women\'s-leather-bag/2.webp',
    ],
    variants: [
      { id: 'v14-os-tan', label: 'One Size / Espresso', size: 'OS', colorName: 'Espresso', colorHex: '#451A03', inStock: true },
      { id: 'v14-os-blu', label: 'One Size / Cobalt', size: 'OS', colorName: 'Cobalt', colorHex: '#1D4ED8', inStock: true },
    ],
  },
];
