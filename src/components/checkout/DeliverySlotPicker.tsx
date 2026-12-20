'use client';

import { CalendarClock } from 'lucide-react';
import { DELIVERY_SLOTS } from '@/data/addresses';
import { useShopStore } from '@/store/useShopStore';

export function DeliverySlotPicker() {
  const selectedSlotId = useShopStore((s) => s.selectedSlotId);
  const setDeliverySlot = useShopStore((s) => s.setDeliverySlot);

  return (
    <section
      aria-label="Delivery slot"
      className="rounded-2xl border border-border bg-surface p-4 sm:p-6"
    >
      <div className="flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-crimson" aria-hidden="true" />
        <h2 className="font-display text-lg font-bold text-ink">
          Delivery Slot
        </h2>
      </div>

      <div
        role="radiogroup"
        aria-label="Select a delivery slot"
        className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {DELIVERY_SLOTS.map((slot) => {
          const isSelected = slot.id === selectedSlotId;
          return (
            <button
              key={slot.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setDeliverySlot(slot.id)}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                isSelected
                  ? 'border-ink bg-canvas'
                  : 'border-border bg-surface hover:border-ink/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-ink">{slot.label}</p>
                <span
                  className={`h-3.5 w-3.5 rounded-full border ${
                    isSelected
                      ? 'border-4 border-crimson bg-surface'
                      : 'border-muted-ink/40'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 text-xs font-semibold text-crimson">
                {slot.eta}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-ink">{slot.window}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
