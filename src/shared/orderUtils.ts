import type {
  CafeSettings,
  CartItem,
  MenuItem,
  OrderItemSnapshot,
  PizzaSize,
} from './types.ts';
import { MENU_SUBSECTIONS } from './menuData.ts';

export const LARGE_PIZZA_SURCHARGE_INR = 100;

export function formatInr(amount: number): string {
  const safe = Math.round(Number(amount) || 0);
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function buildCartLineKey(
  productId: string,
  selectedSize?: PizzaSize,
  selectedComboOption?: string,
): string {
  const sizePart = selectedSize ? `::size:${selectedSize}` : '';
  const comboPart = selectedComboOption ? `::combo:${selectedComboOption}` : '';
  return `${productId}${sizePart}${comboPart}`;
}

export function calculateProductUnitPrice(
  product: MenuItem,
  selectedSize?: PizzaSize,
): number {
  const basePrice = Math.round(Number(product.price));
  if (product.isPizza && selectedSize === 'Large') {
    return basePrice + LARGE_PIZZA_SURCHARGE_INR;
  }
  return basePrice;
}

export function getDisplayProductName(
  product: MenuItem,
  selectedSize?: PizzaSize,
): string {
  if (product.isPizza && selectedSize) {
    const base = product.name.replace(/\s*\(Medium\)\s*$/i, '').trim();
    return `${base} (${selectedSize})`;
  }
  return product.name;
}

export function calculateCartTotals(items: CartItem[]): {
  totalUnits: number;
  distinctProducts: number;
  subtotal: number;
  grandTotal: number;
} {
  let totalUnits = 0;
  let subtotal = 0;
  for (const item of items) {
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0));
    const unit = Math.max(0, Math.round(Number(item.unitPrice) || 0));
    totalUnits += qty;
    subtotal += unit * qty;
  }
  return {
    totalUnits,
    distinctProducts: items.length,
    subtotal,
    grandTotal: subtotal,
  };
}

export function getKolkataTimestampParts(date: Date = new Date()): {
  orderDate: string; // DD-MM-YYYY
  orderTime: string; // hh:mm AM/PM
  isoDateLocal: string; // YYYY-MM-DD
  time24Local: string; // HH:mm
} {
  const dateFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const parts = dateFormatter.formatToParts(date);
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const orderTime = timeFormatter.format(date).toUpperCase();

  const time24Formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const time24Local = time24Formatter.format(date);

  return {
    orderDate: `${day}-${month}-${year}`,
    orderTime,
    isoDateLocal: `${year}-${month}-${day}`,
    time24Local,
  };
}

export function formatIsoDateToDisplay(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function format24hTo12h(time24: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time24.trim());
  if (!match) return time24;
  const hour24 = Number(match[1]);
  const minute = match[2];
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, '0')}:${minute} ${period}`;
}

export function isTimeWithinBusinessHours(
  time24: string,
  settings: Pick<CafeSettings, 'openingTime' | 'closingTime'>,
): boolean {
  const parseMinutes = (val: string): number | null => {
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(val.trim());
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  };
  const visitMin = parseMinutes(time24);
  const openMin = parseMinutes(settings.openingTime);
  const closeMin = parseMinutes(settings.closingTime);
  if (visitMin === null || openMin === null || closeMin === null) return false;
  return visitMin >= openMin && visitMin <= closeMin;
}

export function normalizeIndianMobile(raw: string): {
  valid: boolean;
  formatted: string;
  digits10: string;
} {
  const digitsOnly = raw.replace(/\D/g, '');
  let ten = digitsOnly;
  if (ten.length === 12 && ten.startsWith('91')) {
    ten = ten.slice(2);
  } else if (ten.length === 11 && ten.startsWith('0')) {
    ten = ten.slice(1);
  }
  const valid = /^[6-9]\d{9}$/.test(ten);
  return {
    valid,
    digits10: ten,
    formatted: valid ? `+91 ${ten}` : raw.trim(),
  };
}

export function getSubsectionName(subsectionId: string): string {
  return MENU_SUBSECTIONS.find((s) => s.id === subsectionId)?.name ?? subsectionId;
}

export function formatWhatsAppOrderReceipt(params: {
  orderId: string;
  customerName: string;
  customerPhone: string;
  orderDate: string;
  orderTime: string;
  visitDate: string;
  visitTime: string;
  seatingName: string;
  items: OrderItemSnapshot[];
  totalUnits: number;
  distinctProducts: number;
  grandTotal: number;
}): string {
  const itemLines = params.items
    .map((item, idx) => {
      const optionParts: string[] = [];
      if (item.selectedSize) {
        optionParts.push(`      Size: ${item.selectedSize}`);
      }
      if (item.selectedComboOption) {
        optionParts.push(`      Selected Drink: ${item.selectedComboOption}`);
      }
      if (item.comboContents && item.comboContents.length > 0) {
        optionParts.push(`      Includes: ${item.comboContents.join(', ')}`);
      }
      const lines = [
        `${idx + 1}. ${item.productName}`,
        ...optionParts,
        `      Quantity: ${item.quantity}`,
        `      Unit Price: ₹${item.unitPrice}`,
        `      Subtotal: ₹${item.lineSubtotal}`,
      ];
      return lines.join('\n');
    })
    .join('\n');

  const displayVisitDate = formatIsoDateToDisplay(params.visitDate);
  const displayVisitTime = format24hTo12h(params.visitTime);

  return [
    'LASSI N CAFÉ CHIKMAGALUR',
    'NEW CUSTOMER ORDER',
    '',
    `Order ID: ${params.orderId}`,
    `Customer Name: ${params.customerName}`,
    `Mobile Number: ${params.customerPhone}`,
    `Order Date: ${params.orderDate}`,
    `Order Time: ${params.orderTime}`,
    `Visit Date: ${displayVisitDate}`,
    `Visit Time: ${displayVisitTime}`,
    `Seating: ${params.seatingName}`,
    '',
    '---',
    'CUSTOMER ORDER DETAILS',
    '',
    itemLines,
    '',
    '---',
    'ORDER SUMMARY',
    '',
    `Total Units: ${params.totalUnits}`,
    `Distinct Products: ${params.distinctProducts}`,
    `GRAND TOTAL: ₹${params.grandTotal}`,
    '',
    '---',
    'Thank you for choosing Lassi n Café!',
    'We appreciate your visit and look forward to serving you again.',
    'LASSI N CAFÉ CHIKMAGALUR',
    'Visit Again!',
  ].join('\n');
}

export function buildWhatsAppClickToChatUrl(
  recipientDigits: string,
  receiptText: string,
): string {
  const cleanDigits = recipientDigits.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(receiptText)}`;
}

export const DIRECT_WHATSAPP_ORDER_NUMBER = '918105272711';

export const CABINET_ORDER_OPTIONS = [
  'Cabinet 1',
  'Cabinet 2',
  'Cabinet 3',
  'Cabinet 4 - Birthday Hall',
  'Cabinet 5 - Family Hall',
  'Cabinet 6',
  'Cabinet 7',
  'Cabinet 8',
  'Cabinet 9',
  'Cabinet 10',
] as const;

export function formatKolkataOrderDateTime(date: Date = new Date()): string {
  const datePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const timePart = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(date)
    .toUpperCase();

  return `${datePart}, ${timePart}`;
}

export function buildDirectWhatsAppOrderMessage(params: {
  customerName: string;
  customerPhone: string;
  cabinet: string;
  dateTimeIst: string;
  paymentMethod: string;
  items: CartItem[];
}): string {
  const totals = calculateCartTotals(params.items);
  const itemLines = params.items
    .map((item) => {
      const lineTotal = Math.round(item.unitPrice * item.quantity);
      const itemLabel = item.selectedComboOption
        ? `${item.name} (${item.selectedComboOption})`
        : item.name;
      return `${item.quantity} x ${itemLabel} - Rs ${lineTotal}`;
    })
    .join('\n');

  return [
    '*NEW ORDER - Lassi In Cafe*',
    'Customer Details:',
    `Name: ${params.customerName.trim()}`,
    `Phone: ${params.customerPhone.trim()}`,
    `Cabinet: ${params.cabinet.trim()}`,
    `Date & Time: ${params.dateTimeIst.trim()}`,
    '',
    'Order Items:',
    itemLines,
    '',
    `Total Dishes: ${totals.distinctProducts}`,
    `Total Items: ${totals.totalUnits}`,
    `Grand Bill: Rs ${Math.round(totals.grandTotal)}`,
    `Payment: ${params.paymentMethod.trim()}`,
    '',
    'Thank you for visiting Lassi In Cafe! We loved serving you. We hope to see you again soon - your next visit will be even more special!',
  ].join('\n');
}

export function buildDirectWhatsAppOrderUrl(params: {
  customerName: string;
  customerPhone: string;
  cabinet: string;
  dateTimeIst?: string;
  paymentMethod: string;
  items: CartItem[];
}): { message: string; url: string; total: number; dateTimeIst: string } {
  const totals = calculateCartTotals(params.items);
  const dateTimeIst = params.dateTimeIst ?? formatKolkataOrderDateTime(new Date());
  const message = buildDirectWhatsAppOrderMessage({
    ...params,
    dateTimeIst,
  });
  const url = `https://wa.me/${DIRECT_WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(
    message,
  )}`;
  return {
    message,
    url,
    total: totals.grandTotal,
    dateTimeIst,
  };
}


