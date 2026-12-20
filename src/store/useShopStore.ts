'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { INITIAL_ADDRESSES, DELIVERY_SLOTS } from '@/data/addresses';
import { COUPONS } from '@/data/coupons';
import { PRODUCTS } from '@/data/products';
import { evaluateCoupon } from '@/lib/pricing';
import type {
  Address,
  BagItem,
  OrderReceipt,
  PaymentMethodType,
} from '@/types/shop';

interface RemovedItemSnapshot {
  item: BagItem;
  index: number;
}

interface ShopState {
  hasHydrated: boolean;
  bag: BagItem[];
  wishlist: string[]; // productIds
  appliedCouponCode: string | null;
  addresses: Address[];
  selectedAddressId: string;
  selectedSlotId: string;
  lastPaymentMethod: PaymentMethodType;
  lastRemoved: RemovedItemSnapshot | null;
  lastOrder: OrderReceipt | null;
  searchQuery: string;

  setHasHydrated: (hydrated: boolean) => void;
  setSearchQuery: (query: string) => void;
  addToBag: (productId: string, variantId: string, quantity?: number) => void;
  updateQty: (productId: string, variantId: string, quantity: number) => void;
  changeVariant: (
    productId: string,
    oldVariantId: string,
    newVariantId: string
  ) => void;
  removeFromBag: (productId: string, variantId: string) => void;
  undoRemove: () => void;
  dismissUndo: () => void;
  clearBag: () => void;

  toggleWishlist: (productId: string) => void;
  moveToWishlist: (productId: string, variantId: string) => void;

  applyCoupon: (code: string) => { ok: boolean; error?: string };
  removeCoupon: () => void;

  selectAddress: (id: string) => void;
  addAddress: (address: Omit<Address, 'id'>) => string;
  setDeliverySlot: (slotId: string) => void;
  setLastPaymentMethod: (method: PaymentMethodType) => void;
  setLastOrder: (order: OrderReceipt | null) => void;
}

function getBagSubtotal(bag: BagItem[]): number {
  const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
  return bag.reduce((sum, item) => {
    const product = productMap.get(item.productId);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);
}

function revalidateCouponCode(
  bag: BagItem[],
  currentCode: string | null
): string | null {
  if (!currentCode) return null;
  const coupon = COUPONS.find((c) => c.code === currentCode);
  if (!coupon) return null;
  const subtotal = getBagSubtotal(bag);
  return evaluateCoupon(coupon, subtotal).eligible ? currentCode : null;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      bag: [],
      wishlist: [],
      appliedCouponCode: null,
      addresses: INITIAL_ADDRESSES,
      selectedAddressId: INITIAL_ADDRESSES[0].id,
      selectedSlotId: DELIVERY_SLOTS[0].id,
      lastPaymentMethod: 'upi',
      lastRemoved: null,
      lastOrder: null,
      searchQuery: '',

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      addToBag: (productId, variantId, quantity = 1) => {
        const { bag, appliedCouponCode } = get();
        const existingIndex = bag.findIndex(
          (i) => i.productId === productId && i.variantId === variantId
        );
        const nextBag =
          existingIndex >= 0
            ? bag.map((item, idx) =>
                idx === existingIndex
                  ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
                  : item
              )
            : [...bag, { productId, variantId, quantity }];

        set({
          bag: nextBag,
          lastRemoved: null,
          appliedCouponCode: revalidateCouponCode(nextBag, appliedCouponCode),
        });
      },

      updateQty: (productId, variantId, quantity) => {
        if (quantity <= 0) {
          get().removeFromBag(productId, variantId);
          return;
        }
        const { bag, appliedCouponCode } = get();
        const clamped = Math.min(10, Math.max(1, quantity));
        const nextBag = bag.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: clamped }
            : item
        );
        set({
          bag: nextBag,
          appliedCouponCode: revalidateCouponCode(nextBag, appliedCouponCode),
        });
      },

      changeVariant: (productId, oldVariantId, newVariantId) => {
        if (oldVariantId === newVariantId) return;
        const { bag } = get();
        const oldItem = bag.find(
          (i) => i.productId === productId && i.variantId === oldVariantId
        );
        if (!oldItem) return;

        const targetExisting = bag.find(
          (i) => i.productId === productId && i.variantId === newVariantId
        );

        let nextBag: BagItem[];
        if (targetExisting) {
          nextBag = bag
            .filter(
              (i) =>
                !(i.productId === productId && i.variantId === oldVariantId)
            )
            .map((i) =>
              i.productId === productId && i.variantId === newVariantId
                ? { ...i, quantity: Math.min(10, i.quantity + oldItem.quantity) }
                : i
            );
        } else {
          nextBag = bag.map((i) =>
            i.productId === productId && i.variantId === oldVariantId
              ? { ...i, variantId: newVariantId }
              : i
          );
        }
        set({ bag: nextBag });
      },

      removeFromBag: (productId, variantId) => {
        const { bag, appliedCouponCode } = get();
        const index = bag.findIndex(
          (i) => i.productId === productId && i.variantId === variantId
        );
        if (index < 0) return;

        const removedItem = bag[index];
        const nextBag = bag.filter((_, idx) => idx !== index);

        set({
          bag: nextBag,
          lastRemoved: { item: removedItem, index },
          appliedCouponCode: revalidateCouponCode(nextBag, appliedCouponCode),
        });
      },

      undoRemove: () => {
        const { lastRemoved, bag } = get();
        if (!lastRemoved) return;
        const nextBag = [...bag];
        const insertAt = Math.min(lastRemoved.index, nextBag.length);
        nextBag.splice(insertAt, 0, lastRemoved.item);
        set({ bag: nextBag, lastRemoved: null });
      },

      dismissUndo: () => set({ lastRemoved: null }),

      clearBag: () =>
        set({ bag: [], appliedCouponCode: null, lastRemoved: null }),

      toggleWishlist: (productId) => {
        const { wishlist } = get();
        const exists = wishlist.includes(productId);
        set({
          wishlist: exists
            ? wishlist.filter((id) => id !== productId)
            : [...wishlist, productId],
        });
      },

      moveToWishlist: (productId, variantId) => {
        const { wishlist } = get();
        if (!wishlist.includes(productId)) {
          set({ wishlist: [...wishlist, productId] });
        }
        get().removeFromBag(productId, variantId);
      },

      applyCoupon: (rawCode) => {
        const normalized = rawCode.trim().toUpperCase();
        if (!normalized) {
          return { ok: false, error: 'Please enter a coupon code.' };
        }
        const coupon = COUPONS.find((c) => c.code === normalized);
        if (!coupon) {
          return {
            ok: false,
            error: `Code "${normalized}" is invalid or has expired.`,
          };
        }
        const subtotal = getBagSubtotal(get().bag);
        const evaluation = evaluateCoupon(coupon, subtotal);
        if (!evaluation.eligible) {
          return {
            ok: false,
            error: evaluation.reason ?? 'Minimum order not met.',
          };
        }
        set({ appliedCouponCode: coupon.code });
        return { ok: true };
      },

      removeCoupon: () => set({ appliedCouponCode: null }),

      selectAddress: (id) => set({ selectedAddressId: id }),

      addAddress: (addressInput) => {
        const id = `addr-${Date.now()}`;
        const newAddress: Address = { ...addressInput, id };
        set((state) => ({
          addresses: [newAddress, ...state.addresses],
          selectedAddressId: id,
        }));
        return id;
      },

      setDeliverySlot: (slotId) => set({ selectedSlotId: slotId }),

      setLastPaymentMethod: (method) => set({ lastPaymentMethod: method }),

      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    {
      name: 'quickiee-shop-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bag: state.bag,
        wishlist: state.wishlist,
        appliedCouponCode: state.appliedCouponCode,
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        selectedSlotId: state.selectedSlotId,
        lastPaymentMethod: state.lastPaymentMethod,
        lastOrder: state.lastOrder,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
