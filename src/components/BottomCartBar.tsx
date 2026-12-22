import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import { formatInr } from '../shared/orderUtils.ts';

export const BottomCartBar: React.FC = () => {
  const {
    currentPath,
    cart,
    cartTotals,
    isCartOpen,
    setCartOpen,
  } = useCafe();

  const cleanPath = currentPath.split('?')[0];
  if (
    cart.length === 0 ||
    isCartOpen ||
    cleanPath.startsWith('/admin') ||
    cleanPath.startsWith('/order/confirmation')
  ) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Active Shopping Cart Summary"
      className="fixed bottom-0 inset-x-0 z-40 px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="max-w-[920px] mx-auto pointer-events-auto rounded-xl bg-[#171310] text-[#F8F3E9] border border-[#D6B779]/45 shadow-2xl px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#241912] border border-[#D6B779]/35 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4 text-[#D6B779]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#F8F3E9] truncate tabular-nums">
              {cartTotals.totalUnits} {cartTotals.totalUnits === 1 ? 'Unit' : 'Units'} ·{' '}
              {cartTotals.distinctProducts}{' '}
              {cartTotals.distinctProducts === 1 ? 'Item' : 'Items'}
            </p>
            <p className="text-xs text-[#D6B779] font-mono font-semibold tabular-nums">
              Subtotal: {formatInr(cartTotals.subtotal)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 min-h-[42px] rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] font-semibold text-xs uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Cart</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
