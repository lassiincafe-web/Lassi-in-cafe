import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  CafeSettings,
  CatalogOverride,
  MenuItem,
  NotificationRecord,
  OrderRecord,
  OrderStatus,
  SeatingOption,
} from '../shared/types.ts';
import {
  AUTHORITATIVE_MENU_ITEMS,
  DEFAULT_CAFE_SETTINGS,
  DEFAULT_SEATING_INVENTORY,
} from '../shared/menuData.ts';

export interface StoredOrderEntry {
  order: OrderRecord;
  accessTokenHash: string;
}

export interface PersistentCafeStore {
  catalogOverrides: Record<string, CatalogOverride>;
  customProducts: MenuItem[];
  seatingInventory: SeatingOption[];
  settings: CafeSettings;
  orders: StoredOrderEntry[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.join(DATA_DIR, 'cafe-store.json');

const DEFAULT_STORE: PersistentCafeStore = {
  catalogOverrides: {},
  customProducts: [],
  seatingInventory: DEFAULT_SEATING_INVENTORY.map((s) => ({ ...s })),
  settings: { ...DEFAULT_CAFE_SETTINGS },
  orders: [],
};

let cachedStore: PersistentCafeStore | null = null;
let writeChain: Promise<void> = Promise.resolve();

export function hashAccessToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateConfirmationToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

export async function readStore(): Promise<PersistentCafeStore> {
  if (cachedStore) {
    return cachedStore;
  }
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistentCafeStore>;
    cachedStore = {
      catalogOverrides: parsed.catalogOverrides ?? {},
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
      seatingInventory:
        Array.isArray(parsed.seatingInventory) && parsed.seatingInventory.length > 0
          ? parsed.seatingInventory
          : DEFAULT_SEATING_INVENTORY.map((s) => ({ ...s })),
      settings: {
        ...DEFAULT_CAFE_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
    return cachedStore;
  } catch {
    cachedStore = {
      catalogOverrides: {},
      customProducts: [],
      seatingInventory: DEFAULT_SEATING_INVENTORY.map((s) => ({ ...s })),
      settings: { ...DEFAULT_CAFE_SETTINGS },
      orders: [],
    };
    return cachedStore;
  }
}

export async function mutateStore<T>(
  mutator: (store: PersistentCafeStore) => Promise<T> | T,
): Promise<T> {
  let result!: T;
  const run = writeChain.then(async () => {
    const store = await readStore();
    result = await mutator(store);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = `${STORE_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tmpFile, STORE_FILE);
  });
  writeChain = run.catch((err) => {
    console.error('Store mutation error:', err);
  });
  await run;
  return result;
}

export function getMergedCatalog(store: PersistentCafeStore): MenuItem[] {
  const basePlusCustom = [...AUTHORITATIVE_MENU_ITEMS, ...store.customProducts];
  return basePlusCustom.map((item) => {
    const override = store.catalogOverrides[item.id];
    if (!override) return { ...item };
    return {
      ...item,
      name: override.name !== undefined ? override.name : item.name,
      price: override.price !== undefined ? override.price : item.price,
      available: override.available,
      imageUrl: override.imageUrl !== undefined ? override.imageUrl : item.imageUrl,
    };
  });
}

export async function updateOrderNotificationStatusByProviderId(
  providerMessageId: string,
  status: 'delivered' | 'failed',
  timestampIso: string,
  errorDetails?: string,
): Promise<boolean> {
  return mutateStore((store) => {
    let updated = false;
    for (const entry of store.orders) {
      for (const notif of entry.order.notifications) {
        if (notif.providerMessageId === providerMessageId) {
          notif.status = status;
          if (status === 'delivered') {
            notif.deliveredAt = timestampIso;
          }
          if (errorDetails) {
            notif.errorDetails = errorDetails;
          }
          entry.order.updatedAtIso = timestampIso;
          updated = true;
        }
      }
    }
    return updated;
  });
}

export function computeAdminMetrics(orders: OrderRecord[], todayDateDisplay: string) {
  let pendingOrders = 0;
  let acceptedOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let todayOrders = 0;
  let totalUnitsOrdered = 0;
  let completedOrderValue = 0;
  let activePipelineValue = 0;

  for (const order of orders) {
    if (order.orderDate === todayDateDisplay) {
      todayOrders += 1;
    }
    totalUnitsOrdered += order.totalUnits;
    if (order.orderStatus === 'pending') {
      pendingOrders += 1;
      activePipelineValue += order.grandTotal;
    } else if (order.orderStatus === 'accepted') {
      acceptedOrders += 1;
      activePipelineValue += order.grandTotal;
    } else if (order.orderStatus === 'completed') {
      completedOrders += 1;
      completedOrderValue += order.grandTotal;
    } else if (order.orderStatus === 'cancelled') {
      cancelledOrders += 1;
    }
  }

  return {
    totalOrders: orders.length,
    todayOrders,
    pendingOrders,
    acceptedOrders,
    completedOrders,
    cancelledOrders,
    totalUnitsOrdered,
    completedOrderValue,
    activePipelineValue,
  };
}

export function validateStatusTransition(status: string): status is OrderStatus {
  return status === 'pending' || status === 'accepted' || status === 'completed' || status === 'cancelled';
}

export type { NotificationRecord };
