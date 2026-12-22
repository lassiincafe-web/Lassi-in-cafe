import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';

export const OrderConfirmationPage: React.FC = () => {
  const { navigate } = useCafe();

  return (
    <div className="max-w-[720px] mx-auto px-4 py-16">
      <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#171310] text-[#D6B779] flex items-center justify-center mx-auto">
          <MessageCircle className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#171310]">
          Direct WhatsApp Ordering
        </h1>
        <p className="text-sm text-[#452D20] max-w-md mx-auto leading-relaxed">
          All orders are placed directly via WhatsApp with Lassi n Café Chikmagalur so your order
          reaches us immediately.
        </p>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="px-5 py-3 min-h-[44px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
        >
          Browse Menu &amp; Order
        </button>
      </div>
    </div>
  );
};
