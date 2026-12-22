import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageSquare,
  Phone,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import { BUSINESS_INFO } from '../shared/menuData.ts';
import {
  format24hTo12h,
  formatInr,
  formatIsoDateToDisplay,
} from '../shared/orderUtils.ts';
import type { OrderRecord } from '../shared/types.ts';

export const OrderConfirmationPage: React.FC = () => {
  const { currentPath, navigate, pushToast, settings } = useCafe();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const queryStr = currentPath.split('?')[1] ?? '';
    const params = new URLSearchParams(queryStr);
    const id = params.get('id');
    const token = params.get('token');

    if (!id || !token) {
      setError('Order reference or verification token is missing.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/orders/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          order?: OrderRecord;
          error?: string;
        };
        if (!res.ok || !data.order) {
          throw new Error(data.error ?? 'Unable to retrieve order confirmation.');
        }
        if (!cancelled) {
          setOrder(data.order);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to retrieve order confirmation.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPath]);

  const handleCopyReceipt = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.receiptText);
      pushToast('Order receipt copied to clipboard', 'success');
    } catch {
      pushToast('Unable to copy receipt automatically', 'warning');
    }
  };

  if (loading) {
    return (
      <div className="max-w-[820px] mx-auto px-4 py-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#B99559] mx-auto" />
        <p className="text-sm text-[#452D20]">Loading your order confirmation...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-[720px] mx-auto px-4 py-16">
        <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-8 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-[#9B2C2C] mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-[#171310]">
            Order Details Unavailable
          </h1>
          <p className="text-sm text-[#452D20]">{error ?? 'Order not found.'}</p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="px-5 py-2.5 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.1em]"
          >
            Return to Menu
          </button>
        </div>
      </div>
    );
  }

  const isCloudApi = order.notifications.some((n) => n.method === 'whatsapp_cloud_api');

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Submission Header */}
      <div className="rounded-2xl bg-[#171310] text-[#F8F3E9] border border-[#D6B779]/30 p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#D6B779] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.18em] text-[#D6B779] font-semibold">
              Order Successfully Submitted
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F8F3E9]">
              Order ID: <span className="font-mono">{order.orderId}</span>
            </h1>
            <p className="text-sm text-[#EEE4D3]/85">
              Submitted on {order.orderDate} at {order.orderTime} (IST) ·{' '}
              <span className="text-[#E7D4A7] font-medium">
                Restaurant Confirmation Pending
              </span>
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-[#241912] border border-[#D6B779]/25 p-4 text-xs sm:text-sm text-[#EEE4D3]/90 leading-relaxed">
          Your order and requested visit details have been saved. Your seating preference (
          <strong className="text-[#E7D4A7]">{order.seatingName}</strong>) and visit slot remain
          subject to confirmation by {BUSINESS_INFO.officialName}. No online payment has been
          collected.
        </div>
      </div>

      {/* Customer & Visit Details + Order Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#171310]">
            Guest &amp; Visit Details
          </h2>
          <dl className="space-y-2.5 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#A99B8A]">Customer Name</dt>
              <dd className="font-medium text-[#171310]">{order.customerName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#A99B8A]">Mobile Number</dt>
              <dd className="font-mono text-[#171310] tabular-nums">{order.customerPhone}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#A99B8A]">
                Requested Visit Date &amp; Time
              </dt>
              <dd className="font-medium text-[#171310] tabular-nums">
                {formatIsoDateToDisplay(order.visitDate)} · {format24hTo12h(order.visitTime)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#A99B8A]">
                Requested Seating
              </dt>
              <dd className="font-medium text-[#171310]">{order.seatingName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#A99B8A]">Order Status</dt>
              <dd className="font-semibold text-[#B99559] uppercase text-xs tracking-wider">
                {order.orderStatus} (Awaiting Café Confirmation)
              </dd>
            </div>
          </dl>

          <div className="pt-3 border-t border-[#EEE4D3] space-y-2 text-xs text-[#452D20]">
            <p className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#B99559] shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.fullAddress}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#B99559] shrink-0" />
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                className="underline tabular-nums"
              >
                {settings.contactPhone}
              </a>
            </p>
          </div>
        </div>

        <div className="md:col-span-7 rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#171310]">
            Complete Order Summary
          </h2>
          <ul className="divide-y divide-[#EEE4D3] text-sm">
            {order.items.map((item, idx) => (
              <li key={`${item.productId}_${idx}`} className="py-3 flex justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="font-semibold text-[#171310]">
                    {idx + 1}. {item.productName}
                  </p>
                  {item.selectedSize && (
                    <p className="text-xs text-[#452D20]">Size: {item.selectedSize}</p>
                  )}
                  {item.selectedComboOption && (
                    <p className="text-xs text-[#452D20]">
                      Selected Drink: {item.selectedComboOption}
                    </p>
                  )}
                  {item.comboContents && item.comboContents.length > 0 && (
                    <p className="text-xs text-[#A99B8A]">
                      Includes: {item.comboContents.join(', ')}
                    </p>
                  )}
                  <p className="text-xs text-[#452D20] font-mono tabular-nums">
                    Qty {item.quantity} × {formatInr(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono font-semibold text-[#171310] tabular-nums shrink-0">
                  {formatInr(item.lineSubtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-[#D9CBB6] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#452D20]">
              <span>Total Units</span>
              <span className="font-mono tabular-nums">{order.totalUnits}</span>
            </div>
            <div className="flex justify-between text-[#452D20]">
              <span>Distinct Products</span>
              <span className="font-mono tabular-nums">{order.distinctProducts}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#171310] pt-1">
              <span>GRAND TOTAL</span>
              <span className="font-mono tabular-nums">{formatInr(order.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Truthful WhatsApp Notification Status & 3-Recipient Actions */}
      <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#B99559]" />
            <h2 className="font-display text-2xl font-semibold text-[#171310]">
              WhatsApp Notification Status
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyReceipt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#D9CBB6] text-xs font-semibold text-[#352419] hover:bg-[#EEE4D3]"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Order Receipt</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#452D20] leading-relaxed">
          {isCloudApi
            ? 'Automated WhatsApp Business Cloud API notifications were dispatched independently to all three café recipients. Delivery status updates automatically upon provider confirmation.'
            : 'Automated WhatsApp Business Cloud API credentials are not currently active on the server, so automatic background delivery has not been sent. Use the verified WhatsApp Click-to-Chat options below to send your complete order receipt directly to each café recipient.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {order.notifications.map((notif) => (
            <div
              key={notif.recipientIndex}
              className="rounded-lg border border-[#D9CBB6] bg-[#F8F3E9] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#171310]">
                  {notif.recipientLabel}
                </p>
                <p className="text-xs font-mono text-[#452D20] tabular-nums">
                  {notif.recipientPhone}
                </p>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#B99559] pt-1">
                  Status: {notif.status.replace(/_/g, ' ')}
                </p>
                {notif.errorDetails && (
                  <p className="text-[11px] text-[#9B2C2C]">{notif.errorDetails}</p>
                )}
              </div>

              {notif.clickToChatUrl && (
                <a
                  href={notif.clickToChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold transition-colors"
                >
                  <span>Send via WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Exact Formatted Receipt Preview */}
        <details className="pt-2">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.1em] text-[#352419] hover:text-[#B99559]">
            View Complete Formatted Order Receipt
          </summary>
          <pre className="mt-3 p-4 rounded-lg bg-[#171310] text-[#EEE4D3] text-xs font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
            {order.receiptText}
          </pre>
        </details>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="px-5 py-3 rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.1em]"
        >
          Back to Menu &amp; Order
        </button>
        <a
          href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#B99559] text-[#352419] hover:bg-[#EEE4D3] text-xs font-semibold uppercase tracking-[0.1em]"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Call Café ({settings.contactPhone})</span>
        </a>
      </div>
    </div>
  );
};
