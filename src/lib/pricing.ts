import type {
  BagItem,
  CardNetwork,
  Coupon,
  OrderTotals,
  Product,
} from '@/types/shop';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_AMOUNT = 5000;

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function generateOrderId(): string {
  return `LE-${Date.now().toString().slice(-6)}`;
}

export function evaluateCoupon(
  coupon: Coupon,
  subtotal: number
): { eligible: boolean; discountAmount: number; reason: string | null } {
  if (subtotal <= 0) {
    return {
      eligible: false,
      discountAmount: 0,
      reason: 'Add items to your bag to unlock this offer',
    };
  }

  if (subtotal < coupon.minOrder) {
    const remaining = coupon.minOrder - subtotal;
    return {
      eligible: false,
      discountAmount: 0,
      reason: `Add ${formatINR(remaining)} more to unlock`,
    };
  }

  let discountAmount = 0;
  if (coupon.type === 'flat') {
    discountAmount = Math.min(coupon.value, subtotal);
  } else {
    const raw = Math.round((subtotal * coupon.value) / 100);
    discountAmount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  }

  return {
    eligible: true,
    discountAmount: Math.max(0, discountAmount),
    reason: null,
  };
}

export function findBestCouponCode(
  coupons: Coupon[],
  subtotal: number
): string | null {
  let bestCode: string | null = null;
  let bestDiscount = 0;

  for (const coupon of coupons) {
    const { eligible, discountAmount } = evaluateCoupon(coupon, subtotal);
    if (eligible && discountAmount > bestDiscount) {
      bestDiscount = discountAmount;
      bestCode = coupon.code;
    }
  }

  return bestCode;
}

export function calculateOrderTotals(
  items: BagItem[],
  products: Product[],
  appliedCoupon: Coupon | null
): OrderTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));

  let itemCount = 0;
  let totalMrp = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    itemCount += item.quantity;
    totalMrp += product.mrp * item.quantity;
    subtotal += product.price * item.quantity;
  }

  const productDiscount = Math.max(0, totalMrp - subtotal);

  let couponDiscount = 0;
  if (appliedCoupon && subtotal > 0) {
    const evaluation = evaluateCoupon(appliedCoupon, subtotal);
    if (evaluation.eligible) {
      couponDiscount = evaluation.discountAmount;
    }
  }

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const deliveryFee =
    itemCount === 0
      ? 0
      : subtotal >= FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;

  const amountPayable = afterCoupon + deliveryFee;
  const amountForFreeDelivery =
    itemCount === 0 ? 0 : Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const totalSavings = productDiscount + couponDiscount;

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    amountPayable,
    amountForFreeDelivery,
    totalSavings,
  };
}

export function validateUpiId(upiId: string): boolean {
  const trimmed = upiId.trim();
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed);
}

export function detectCardNetwork(rawDigits: string): CardNetwork {
  const digits = rawDigits.replace(/\D/g, '');
  if (!digits) return 'Unknown';
  if (digits.startsWith('4')) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) {
    return 'Mastercard';
  }
  if (/^(60|6521|6522|81|82|508)/.test(digits)) {
    return 'RuPay';
  }
  return 'Unknown';
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function validateCardExpiry(expiry: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}
