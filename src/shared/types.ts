export type CategoryId =
  | 'drinking-items'
  | 'eating-items'
  | 'meal-combos'
  | 'desserts-sweets';

export interface MenuCategory {
  id: CategoryId;
  code: string;
  name: string;
  displayName: string;
  description: string;
  displayOrder: number;
  active: boolean;
  imageUrl: string;
}

export interface MenuSubsection {
  id: string;
  categoryId: CategoryId;
  code: string;
  name: string;
  displayOrder: number;
}

export type PizzaSize = 'Medium' | 'Large';

export interface MenuItem {
  id: string;
  name: string;
  categoryId: CategoryId;
  subsectionId: string;
  price: number; // Base price in integer INR (for Pizza, this is Medium price)
  available: boolean;
  displayOrder: number;
  description?: string;
  subGroup?: string; // e.g., "Chicken Pizza" | "Veg Pizza"
  isPizza?: boolean;
  isCombo?: boolean;
  comboContents?: string[];
  comboDrinkOptions?: string[]; // When present, customer MUST pick exactly 1 option
  imageUrl?: string;
}

export interface CatalogOverride {
  productId: string;
  name?: string;
  price?: number;
  available: boolean;
  imageUrl?: string;
  updatedAt: string;
}

export interface SeatingOption {
  seatingId: string;
  displayName: string;
  active: boolean;
  availabilityNote?: string;
  displayOrder: number;
  updatedAt?: string;
}

export interface CafeSettings {
  openingTime: string; // HH:mm 24h, e.g. "11:00"
  closingTime: string; // HH:mm 24h, e.g. "23:30"
  contactPhone: string;
  googleReviewsUrl: string;
  googleMapsUrl: string;
  updatedAt?: string;
}

export interface CartItem {
  lineKey: string; // Unique per productId + selectedSize + selectedComboOption
  productId: string;
  name: string;
  categoryId: CategoryId;
  subsectionId: string;
  unitPrice: number;
  quantity: number;
  selectedSize?: PizzaSize;
  selectedComboOption?: string;
  comboContents?: string[];
}

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  categoryId: CategoryId;
  subsectionName: string;
  quantity: number;
  unitPrice: number;
  lineSubtotal: number;
  selectedSize?: PizzaSize;
  selectedComboOption?: string;
  comboContents?: string[];
}

export type OrderStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';

export type NotificationDeliveryStatus =
  | 'pending'
  | 'queued'
  | 'sent'
  | 'delivered'
  | 'failed'
  | 'retry_scheduled'
  | 'fallback_click_to_chat';

export interface NotificationRecord {
  recipientIndex: 1 | 2 | 3;
  recipientLabel: string;
  recipientPhone: string;
  method: 'whatsapp_cloud_api' | 'click_to_chat_fallback';
  status: NotificationDeliveryStatus;
  providerMessageId?: string;
  attemptCount: number;
  lastAttemptAt: string;
  deliveredAt?: string;
  errorDetails?: string;
  clickToChatUrl?: string;
}

export interface OrderRecord {
  orderId: string;
  idempotencyKey: string;
  customerName: string;
  customerPhone: string;
  orderDate: string; // DD-MM-YYYY (Asia/Kolkata)
  orderTime: string; // hh:mm AM/PM (Asia/Kolkata)
  visitDate: string; // YYYY-MM-DD or DD-MM-YYYY
  visitTime: string; // 12-hr or 24-hr formatted consistently
  seatingId: string;
  seatingName: string;
  items: OrderItemSnapshot[];
  totalUnits: number;
  distinctProducts: number;
  grandTotal: number;
  orderStatus: OrderStatus;
  receiptText: string;
  notifications: NotificationRecord[];
  internalNotes?: string;
  statusHistory: Array<{
    status: OrderStatus;
    changedAt: string;
    changedBy: string;
    note?: string;
  }>;
  createdAtIso: string;
  updatedAtIso: string;
}
