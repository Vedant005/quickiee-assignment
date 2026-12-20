export type ProductCategory =
  | "Outerwear"
  | "Tees & Shirts"
  | "Footwear"
  | "Accessories";

export interface ProductVariant {
  id: string;
  label: string;
  size: string;
  colorName: string;
  colorHex: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  mrp: number;
  discountPercent: number;
  images: string[];
  variants: ProductVariant[];
  featured?: boolean;
  tag?: string;
}

export interface BagItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type CouponType = "flat" | "percentage";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
  terms: string[];
}

export interface Address {
  id: string;
  label: "Home" | "Work" | "Other";
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethodType = "upi" | "card" | "netbanking" | "cod";

export type CardNetwork = "Visa" | "Mastercard" | "RuPay" | "Unknown";

export interface SavedCard {
  id: string;
  network: CardNetwork;
  last4: string;
  expiry: string;
  holderName: string;
}

export interface DeliverySlot {
  id: string;
  label: string;
  window: string;
  eta: string;
}

export interface OrderReceiptItem {
  productId: string;
  brand: string;
  name: string;
  variantLabel: string;
  image: string;
  quantity: number;
  unitPrice: number;
  unitMrp: number;
}

export interface OrderTotals {
  itemCount: number;
  totalMrp: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  amountPayable: number;
  amountForFreeDelivery: number;
  totalSavings: number;
}

export interface OrderReceipt {
  orderId: string;
  status: "success" | "failed";
  failureReason?: string;
  createdAt: string;
  estimatedDelivery: string;
  paymentMethod: PaymentMethodType;
  paymentSummary: string;
  address: Address;
  deliverySlot: DeliverySlot;
  items: OrderReceiptItem[];
  totals: OrderTotals;
  appliedCouponCode: string | null;
}
