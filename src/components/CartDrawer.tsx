import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Clock,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import {
  format24hTo12h,
  formatInr,
  getKolkataTimestampParts,
  isTimeWithinBusinessHours,
  normalizeIndianMobile,
} from '../shared/orderUtils.ts';
import type { OrderRecord } from '../shared/types.ts';
import { ProductVisual } from './ProductVisual.tsx';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    cartTotals,
    unavailableCartItems,
    updateLineQuantity,
    removeCartLine,
    clearCart,
    seatingInventory,
    settings,
    navigate,
    pushToast,
  } = useCafe();

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [seatingId, setSeatingId] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2)}`,
  );

  const activeSeating = useMemo(
    () =>
      seatingInventory
        .filter((s) => s.active)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [seatingInventory],
  );

  // Prepopulate visit date and time with current Asia/Kolkata local time when opening checkout
  useEffect(() => {
    if (!isCartOpen) return;
    const now = getKolkataTimestampParts();
    setVisitDate((prev) => prev || now.isoDateLocal);
    setVisitTime((prev) => {
      if (prev) return prev;
      return isTimeWithinBusinessHours(now.time24Local, settings)
        ? now.time24Local
        : settings.openingTime;
    });
    if (!seatingId && activeSeating.length > 0) {
      setSeatingId(activeSeating[0].seatingId);
    }
  }, [isCartOpen, settings, activeSeating, seatingId]);

  // Reset to cart view whenever drawer reopens
  useEffect(() => {
    if (!isCartOpen) {
      setStep('cart');
      setSubmitError(null);
      setFieldErrors({});
    }
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const validateCheckoutFields = (): boolean => {
    const errors: Record<string, string> = {};
    const now = getKolkataTimestampParts();

    if (customerName.trim().length < 2) {
      errors.customerName = 'Please enter your full name (at least 2 characters).';
    }

    const phoneResult = normalizeIndianMobile(customerPhone);
    if (!phoneResult.valid) {
      errors.customerPhone = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (!visitDate) {
      errors.visitDate = 'Please choose your visit date.';
    } else if (visitDate < now.isoDateLocal) {
      errors.visitDate = 'Visit date cannot be in the past.';
    }

    if (!visitTime) {
      errors.visitTime = 'Please choose your visit time.';
    } else if (!isTimeWithinBusinessHours(visitTime, settings)) {
      errors.visitTime = `Please pick a time between ${format24hTo12h(
        settings.openingTime,
      )} and ${format24hTo12h(settings.closingTime)}.`;
    }

    if (!seatingId || !activeSeating.some((s) => s.seatingId === seatingId)) {
      errors.seatingId = 'Please select an available seating preference.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    if (cart.length === 0) {
      setSubmitError('Your cart is empty.');
      return;
    }

    if (unavailableCartItems.length > 0) {
      setSubmitError(
        'One or more items in your cart are currently unavailable. Please remove them before submitting.',
      );
      return;
    }

    if (!validateCheckoutFields()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          visitDate,
          visitTime,
          seatingId,
          idempotencyKey,
          items: cart.map((line) => ({
            productId: line.productId,
            quantity: line.quantity,
            selectedSize: line.selectedSize,
            selectedComboOption: line.selectedComboOption,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        order?: OrderRecord;
        accessToken?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !payload.order || !payload.accessToken) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSubmitError(
          payload.error ??
            'Could not submit your order. Your cart items have been safely preserved.',
        );
        return;
      }

      // Fresh idempotency key for next future order
      setIdempotencyKey(
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      );
      clearCart();
      setCartOpen(false);
      pushToast(`Order ${payload.order.orderId} submitted`, 'success');
      navigate(
        `/order/confirmation?id=${encodeURIComponent(
          payload.order.orderId,
        )}&token=${encodeURIComponent(payload.accessToken)}`,
      );
    } catch {
      setSubmitError(
        'Network interruption while submitting your order. Your cart has been preserved—please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171310]/80 md:bg-[#171310]/60 md:backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={step === 'cart' ? 'Your Order Cart' : 'Customer Order & Visit Scheduling'}
    >
      <div
        className="w-full sm:max-w-lg h-full bg-[#F8F3E9] text-[#171310] shadow-2xl flex flex-col border-l border-[#D9CBB6]"
      >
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
              {step === 'cart' ? 'Your Order Cart' : 'Visit & Order Details'}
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
        {cart.length === 0 ? (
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
              className="px-5 py-2.5 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.1em]"
            >
              Browse Menu
            </button>
          </div>
        ) : step === 'cart' ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {unavailableCartItems.length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg bg-[#9B2C2C]/10 border border-[#9B2C2C]/40 p-3.5 text-xs text-[#742020] flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Unavailable items detected</p>
                    <p className="mt-0.5">
                      Please remove{' '}
                      {unavailableCartItems.map((i) => i.name).join(', ')} before placing your
                      order.
                    </p>
                  </div>
                </div>
              )}

              {cart.map((line) => {
                const isUnavailable = unavailableCartItems.some(
                  (u) => u.lineKey === line.lineKey,
                );
                const lineSubtotal = line.unitPrice * line.quantity;

                return (
                  <div
                    key={line.lineKey}
                    className={`rounded-xl bg-[#FFFDF9] border p-3.5 flex gap-3.5 ${
                      isUnavailable ? 'border-[#9B2C2C]/60' : 'border-[#D9CBB6]'
                    }`}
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
                disabled={unavailableCartItems.length > 0}
                onClick={() => setStep('checkout')}
                className="w-full min-h-[48px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs uppercase tracking-[0.12em] transition-colors"
              >
                Place Order
              </button>
            </div>
          </>
        ) : (
          /* Step 2: Customer Order & Visit Scheduling Form */
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg bg-[#9B2C2C]/10 border border-[#9B2C2C]/40 p-3.5 text-xs text-[#742020]"
                >
                  {submitError}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Customer Full Name
                  </label>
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
                    placeholder="Enter your full name"
                    className="w-full min-h-[44px] px-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                  />
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Mobile Number (India)
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (fieldErrors.customerPhone) {
                        setFieldErrors((p) => ({ ...p, customerPhone: '' }));
                      }
                    }}
                    placeholder="10-digit mobile number (e.g. 9876543210)"
                    className="w-full min-h-[44px] px-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] font-mono focus:outline-none focus:border-[#B99559]"
                  />
                  {fieldErrors.customerPhone && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.customerPhone}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="visit-date"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                    >
                      Visit Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                      <input
                        id="visit-date"
                        type="date"
                        required
                        min={getKolkataTimestampParts().isoDateLocal}
                        value={visitDate}
                        onChange={(e) => {
                          setVisitDate(e.target.value);
                          if (fieldErrors.visitDate) {
                            setFieldErrors((p) => ({ ...p, visitDate: '' }));
                          }
                        }}
                        className="w-full min-h-[44px] pl-9 pr-3 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                      />
                    </div>
                    {fieldErrors.visitDate && (
                      <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.visitDate}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="visit-time"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                    >
                      Visit Time
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-[#B99559] absolute left-3 top-3.5 pointer-events-none" />
                      <input
                        id="visit-time"
                        type="time"
                        required
                        min={settings.openingTime}
                        max={settings.closingTime}
                        value={visitTime}
                        onChange={(e) => {
                          setVisitTime(e.target.value);
                          if (fieldErrors.visitTime) {
                            setFieldErrors((p) => ({ ...p, visitTime: '' }));
                          }
                        }}
                        className="w-full min-h-[44px] pl-9 pr-3 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                      />
                    </div>
                    {fieldErrors.visitTime ? (
                      <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.visitTime}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-[#A99B8A]">
                        Hours: {format24hTo12h(settings.openingTime)}–
                        {format24hTo12h(settings.closingTime)}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="seating-selection"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#352419] mb-1.5"
                  >
                    Seating Selection
                  </label>
                  <select
                    id="seating-selection"
                    required
                    value={seatingId}
                    onChange={(e) => {
                      setSeatingId(e.target.value);
                      if (fieldErrors.seatingId) {
                        setFieldErrors((p) => ({ ...p, seatingId: '' }));
                      }
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-md bg-white border border-[#D9CBB6] text-sm text-[#171310] focus:outline-none focus:border-[#B99559]"
                  >
                    {activeSeating.map((seat) => (
                      <option key={seat.seatingId} value={seat.seatingId}>
                        {seat.displayName}
                        {seat.availabilityNote ? ` (${seat.availabilityNote})` : ''}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.seatingId && (
                    <p className="mt-1 text-xs text-[#9B2C2C]">{fieldErrors.seatingId}</p>
                  )}
                  <p className="mt-1.5 text-[11px] text-[#452D20]">
                    Requested visit time and seating details are subject to restaurant confirmation.
                  </p>
                </div>
              </div>

              {/* Order Summary */}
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
                        <span className="text-[#A99B8A]"> × {line.quantity}</span>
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
                    Grand Total ({cartTotals.totalUnits} units · {cartTotals.distinctProducts}{' '}
                    items)
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatInr(cartTotals.grandTotal)}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#A99B8A] leading-relaxed">
                Privacy &amp; Order Transparency: Your contact details are collected solely to
                process your café order and visit request. No online payment is collected here.
              </p>
            </div>

            <div className="p-5 bg-[#FFFDF9] border-t border-[#D9CBB6] shrink-0">
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] disabled:opacity-60 font-semibold text-xs uppercase tracking-[0.12em] transition-colors inline-flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Order...</span>
                  </>
                ) : (
                  <span>Confirm &amp; Submit Order · {formatInr(cartTotals.grandTotal)}</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
