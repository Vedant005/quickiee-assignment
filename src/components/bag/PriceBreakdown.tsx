import { Sparkles } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { formatINR } from '@/lib/pricing';
import type { OrderTotals } from '@/types/shop';

interface PriceBreakdownProps {
  totals: OrderTotals;
  appliedCouponCode: string | null;
}

export function PriceBreakdown({
  totals,
  appliedCouponCode,
}: PriceBreakdownProps) {
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between text-muted-ink">
        <span>Total MRP ({totals.itemCount} items)</span>
        <span className="font-medium text-ink tabular-nums">
          {formatINR(totals.totalMrp)}
        </span>
      </div>

      <div className="flex items-center justify-between text-muted-ink">
        <span>Product discount</span>
        <span className="font-semibold text-emerald-700 tabular-nums">
          -{formatINR(totals.productDiscount)}
        </span>
      </div>

      {totals.couponDiscount > 0 && (
        <div className="flex items-center justify-between text-muted-ink">
          <span>
            Coupon ({appliedCouponCode})
          </span>
          <span className="font-semibold text-emerald-700 tabular-nums">
            -{formatINR(totals.couponDiscount)}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between text-muted-ink">
        <span>Delivery fee</span>
        {totals.deliveryFee === 0 ? (
          <span className="font-bold text-emerald-700">FREE</span>
        ) : (
          <span className="font-semibold text-ink tabular-nums">
            {formatINR(totals.deliveryFee)}
          </span>
        )}
      </div>

      <Separator className="my-2 bg-border" />

      <div className="flex items-center justify-between text-base font-extrabold text-ink">
        <span>Amount payable</span>
        <span className="text-lg tabular-nums">
          {formatINR(totals.amountPayable)}
        </span>
      </div>

      {totals.totalSavings > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            You&apos;re saving {formatINR(totals.totalSavings)} on this order
          </span>
        </div>
      )}
    </div>
  );
}
