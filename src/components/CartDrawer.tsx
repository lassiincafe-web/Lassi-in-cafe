import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Armchair,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import {
  buildDirectWhatsAppOrderUrl,
  CABINET_ORDER_OPTIONS,
  formatInr,
  formatKolkataOrderDateTime,
  normalizeIndianMobile,
} from '../shared/orderUtils.ts';
import { ProductVisual } from './ProductVisual.tsx';

const PAYMENT_OPTIONS = [
  'Cash on Delivery',
  'UPI (GPay / PhonePe / Paytm)',
  'Pay at Café',
  'Card',
] as const;

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    cartTotals,
    updateLineQuantity,
    removeCartLine,
    clearCart,
    navigate,
    pushToast,
  } = useCafe();

  const [step, setStep] = useState<'cart' | 'checkout' | 'sent'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cabinet, setCabinet] = useState('');
  const [autoDateTime, setAutoDateTime] = useState(() => formatKolkataOrderDateTime());
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_OPTIONS[0]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Keep auto Date & Time fresh in IST while viewing checkout
  useEffect(() => {
    if (!isCartOpen || step !== 'checkout') return;
    setAutoDateTime(formatKolkataOrderDateTime(new Date()));
    const timer = window.setInterval(() => {
      setAutoDateTime(formatKolkataOrderDateTime(new Date()));
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isCartOpen, step]);

  // Reset form & step cleanly whenever drawer closes
  useEffect(() => {
    if (!isCartOpen) {
      setStep('cart');
      setFieldErrors({});
    }
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const validateForm = (): { valid: boolean; formattedPhone: string } => {
    const errors: Record<string, string> = {};

    if (customerName.trim().length < 2) {
      errors.customerName = 'Please enter customer name (at least 2 characters).';
    }

    const phoneResult = normalizeIndianMobile(customerPhone);
    if (!phoneResult.valid) {
      errors.customerPhone = 'Enter a valid 10-digit mobile number.';
    }

    if (!cabinet) {
      errors.cabinet = 'Please select cabinet';
    }

    if (!paymentMethod.trim()) {
      errors.paymentMethod = 'Please select payment method.';
    }

    setFieldErrors(errors);
    return {
      valid: Object.keys(errors).length === 0,
      formattedPhone: phoneResult.digits10,
    };
  };

  const openWhatsAppTab = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      setStep('cart');
      return;
    }

    const { valid, formattedPhone } = validateForm();
    if (!valid) {
      return;
    }

    // Capture exact current IST Date & Time at moment of confirmation
    const exactDateTimeIst = formatKolkataOrderDateTime(new Date());

    // Build WhatsApp message dynamically from real live cart state & form data only
    const { url } = buildDirectWhatsAppOrderUrl({
      customerName: customerName.trim(),
      customerPhone: formattedPhone,
      cabinet,
      dateTimeIst: exactDateTimeIst,
      paymentMethod: paymentMethod.trim(),
      items: cart,
    });

    // 1. Open WhatsApp directly
    openWhatsAppTab(url);

    // 2. Immediately clear cart (and localStorage), clear form fields, reset total to 0
    clearCart();
    setCustomerName('');
    setCustomerPhone('');
    setCabinet('');
    setPaymentMethod(PAYMENT_OPTIONS[0]);
    setFieldErrors({});
    setStep('sent');

    pushToast('Order opened in WhatsApp - Press Send', 'success');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171310]/80 md:bg-[#171310]/60 md:backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={
        step === 'cart'
          ? 'Your Order Cart'
          : step === 'checkout'
          ? 'Order Details'
          : 'Order Opened in WhatsApp'
      }
    >
      <div className="w-full sm:max-w-lg h-full bg-[#F8F3E9] text-[#171310] shadow-2xl flex flex-col border-l border-[#D9CBB6]">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#171310] text-[#F8F3E9] border-b border-[#D6B779]/25 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="p-1.5 rounded-md text-[#E7D4A7] hover:bg-[#241912]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-[#D6B779]" />
            <h2 className="font-display text-2xl font-semibold">
              {step === 'cart'
                ? 'Your Order Cart'
                : step === 'checkout'
                ? 'Order Details'
                : 'WhatsApp Ready'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#EEE4D3] hover:bg-[#241912]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {step === 'sent' ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#171310] flex items-center justify-center text-[#D6B779]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-3xl font-semibold text-[#171310]">
                Order opened in WhatsApp - Press Send
              </h3>
              <p className="text-sm text-[#452D20] max-w-sm leading-relaxed">
                Please tap Send inside WhatsApp to send your order to Lassi n Café Chikmagalur.
                Your cart and total have been reset to ₹0.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/menu');
              }}
              className="px-6 py-3 min-h-[44px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              Browse Menu
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#EEE4D3] flex items-center justify-center text-[#B99559]">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#171310]">
              Your Cart Is Empty
            </h3>
            <p className="text-sm text-[#452D20] max-w-xs leading-relaxed">
              Explore our lassis, milkshakes, gourmet pizzas, meal combos, and sundaes to begin
              your order.
            </p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/menu');
              }}
              className="px-5 py-2.5 min-h-[44px] rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.1em]"
            >
              Browse Menu
            </button>
          </div>
        ) : step === 'cart' ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.map((line) => {
                const lineSubtotal = line.unitPrice * line.quantity;

                return (
                  <div
                    key={line.lineKey}
                    className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-3.5 flex gap-3.5"
                  >
                    <ProductVisual
                      productId={line.productId}
                      productName={line.name}
                      variant="thumb"
                      className="w-16 h-16 rounded-lg shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-sans text-sm font-semibold text-[#171310] leading-snug">
                            {line.name}
                          </h3>
                          {line.selectedSize && (
                            <p className="text-xs text-[#452D20]">
                              Size: <span className="font-medium">{line.selectedSize}</span>
                            </p>
                          )}
                          {line.selectedComboOption && (
                            <p className="text-xs text-[#452D20]">
                              Drink: <span className="font-medium">{line.selectedComboOption}</span>
                            </p>
                          )}
                          {line.comboContents && line.comboContents.length > 0 && (
                            <p className="text-[11px] text-[#A99B8A] leading-snug mt-0.5">
                              Includes: {line.comboContents.join(', ')}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCartLine(line.lineKey)}
                          aria-label={`Remove ${line.name}`}
                          className="p-1.5 text-[#A99B8A] hover:text-[#9B2C2C] transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-[#452D20] font-mono tabular-nums">
                          {formatInr(line.unitPrice)} each
                        </span>

                        <div className="flex items-center gap-3">
                          <div className="inline-flex items-center rounded-md border border-[#D9CBB6] bg-[#F8F3E9]">
                            <button
                              type="button"
                              onClick={() => updateLineQuantity(line.lineKey, -1)}
                              aria-label={`Decrease ${line.name}`}
                              className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center text-[#352419] hover:bg-[#EEE4D3]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-mono font-semibold tabular-nums">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateLineQuantity(line.lineKey, 1)}
                              aria-label={`Increase ${line.name}`}
                              className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center text-[#352419] hover:bg-[#EEE4D3]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-semibold text-[#171310] tabular-nums min-w-[54px] text-right">
                            {formatInr(lineSubtotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cart Summary Footer */}
            <div className="p-5 bg-[#FFFDF9] border-t border-[#D9CBB6] space-y-4 shrink-0">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#452D20]">
                  <span>Total Units</span>
                  <span className="font-mono tabular-nums">{cartTotals.totalUnits}</span>
                </div>
                <div className="flex justify-between text-[#452D20]">
                  <span>Distinct Cart Items</span>
                  <span className="font-mono tabular-nums">{cartTotals.distinctProducts}</span>
                </div>
                <div className="flex justify-between text-[#452D20]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatInr(cartTotals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#171310] pt-2 border-t border-[#EEE4D3]">
                  <span>Grand Total</span>
                  <span className="font-mono tabular-nums">
                    {formatInr(cartTotals.grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full min-h-[48px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] font-semibold text-xs uppercase tracking-[0.12em] transition-colors"
              >
                Place Order
              </button>
            </div>
          </>
        ) : (
          /* Step 2: 3-Field Order Form + Auto Date & Time + Payment Method */
          <form
            noValidate
            onSubmit={handleConfirmOrder}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Customer Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                    <input
                      id="customer-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (fieldErrors.customerName) {
                          setFieldErrors((p) => ({ ...p, customerName: '' }));
                        }
                      }}
                      placeholder="Enter your name"
                      className="w-full min-h-[44px] pl-9 pr-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                    />
                  </div>
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Customer Phone
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                    <input
                      id="customer-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setCustomerPhone(digits);
                        if (fieldErrors.customerPhone) {
                          setFieldErrors((p) => ({ ...p, customerPhone: '' }));
                        }
                      }}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[44px] pl-9 pr-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] font-mono focus:outline-none focus:border-[#B99559]"
                    />
                  </div>
                  {fieldErrors.customerPhone && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.customerPhone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cabinet-selection"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Cabinet
                  </label>
                  <div className="relative">
                    <Armchair className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                    <select
                      id="cabinet-selection"
                      required
                      value={cabinet}
                      onChange={(e) => {
                        setCabinet(e.target.value);
                        if (fieldErrors.cabinet) {
                          setFieldErrors((p) => ({ ...p, cabinet: '' }));
                        }
                      }}
                      className="w-full min-h-[44px] pl-9 pr-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                    >
                      <option value="">Select Cabinet</option>
                      {CABINET_ORDER_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.cabinet && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.cabinet}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="auto-datetime"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Date &amp; Time (Auto IST)
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                    <input
                      id="auto-datetime"
                      type="text"
                      readOnly
                      disabled
                      value={autoDateTime}
                      aria-readonly="true"
                      className="w-full min-h-[44px] pl-9 pr-3.5 rounded-md bg-[#EEE4D3]/70 border border-[#D9CBB6] text-sm text-[#352419] font-mono tabular-nums cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="payment-method"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Payment Method
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                    <select
                      id="payment-method"
                      required
                      value={paymentMethod}
                      onChange={(e) => {
                        setPaymentMethod(e.target.value);
                        if (fieldErrors.paymentMethod) {
                          setFieldErrors((p) => ({ ...p, paymentMethod: '' }));
                        }
                      }}
                      className="w-full min-h-[44px] pl-9 pr-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                    >
                      {PAYMENT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.paymentMethod && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.paymentMethod}</p>
                  )}
                </div>
              </div>

              {/* Real Live Order Summary */}
              <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-4 space-y-2.5">
                <h3 className="font-sans text-xs uppercase tracking-[0.14em] font-semibold text-[#B99559]">
                  Selected Order Summary
                </h3>
                <ul className="divide-y divide-[#EEE4D3] text-xs">
                  {cart.map((line) => (
                    <li
                      key={line.lineKey}
                      className="py-2 flex items-start justify-between gap-2"
                    >
                      <div className="text-[#171310]">
                        <span className="font-medium">{line.name}</span>
                        <span className="text-[#A99B8A]">
                          {' '}
                          × {line.quantity} ({formatInr(line.unitPrice)})
                        </span>
                        {line.selectedComboOption && (
                          <span className="block text-[11px] text-[#452D20]">
                            Drink: {line.selectedComboOption}
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatInr(line.unitPrice * line.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-[#D9CBB6] flex items-center justify-between text-sm font-semibold text-[#171310]">
                  <span>
                    Total ({cartTotals.totalUnits}{' '}
                    {cartTotals.totalUnits === 1 ? 'unit' : 'units'})
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatInr(cartTotals.grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 bg-[#FFFDF9] border-t border-[#D9CBB6] shrink-0">
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] font-semibold text-xs uppercase tracking-[0.12em] transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#D6B779]" />
                <span>CONFIRM ORDER · {formatInr(cartTotals.grandTotal)}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
