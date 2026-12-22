import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  AUTHORITATIVE_MENU_ITEMS,
  DEFAULT_CAFE_SETTINGS,
  DEFAULT_SEATING_INVENTORY,
  MENU_CATEGORIES,
  MENU_SUBSECTIONS,
} from '../shared/menuData.ts';
import {
  buildCartLineKey,
  calculateCartTotals,
  calculateProductUnitPrice,
  getDisplayProductName,
} from '../shared/orderUtils.ts';
import type {
  CafeSettings,
  CartItem,
  MenuCategory,
  MenuItem,
  MenuSubsection,
  PizzaSize,
  SeatingOption,
} from '../shared/types.ts';

const CART_STORAGE_KEY = 'lnc_chikmagalur_cart_v1';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface CafeActionsValue {
  addToCart: (
    product: MenuItem,
    options?: { selectedSize?: PizzaSize; selectedComboOption?: string },
  ) => boolean;
  updateLineQuantity: (lineKey: string, delta: number) => void;
}

interface CartQuantityStore {
  getQty: (lineKey: string) => number;
  subscribe: (listener: () => void) => () => void;
  syncCart: (items: CartItem[]) => void;
}

interface CafeContextValue {
  currentPath: string;
  navigate: (to: string) => void;
  loadingCatalog: boolean;
  catalogError: string | null;
  categories: MenuCategory[];
  subsections: MenuSubsection[];
  products: MenuItem[];
  seatingInventory: SeatingOption[];
  settings: CafeSettings;
  whatsappMode: 'whatsapp_cloud_api' | 'click_to_chat_fallback';
  refreshBootstrap: () => Promise<void>;
  cart: CartItem[];
  cartTotals: {
    totalUnits: number;
    distinctProducts: number;
    subtotal: number;
    grandTotal: number;
  };
  unavailableCartItems: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  addToCart: (
    product: MenuItem,
    options?: { selectedSize?: PizzaSize; selectedComboOption?: string },
  ) => boolean;
  updateLineQuantity: (lineKey: string, delta: number) => void;
  removeCartLine: (lineKey: string) => void;
  clearCart: () => void;
  getQuantityForProduct: (
    productId: string,
    selectedSize?: PizzaSize,
    selectedComboOption?: string,
  ) => number;
  toasts: ToastMessage[];
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const CafeContext = createContext<CafeContextValue | null>(null);
const CafeActionsContext = createContext<CafeActionsValue | null>(null);
const CartQuantityStoreContext = createContext<CartQuantityStore | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.lineKey === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function purgeStoredCart(): void {
  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
    window.sessionStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage access errors gracefully
  }
}

export const CafeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search;
  });

  const categories = MENU_CATEGORIES;
  const subsections = MENU_SUBSECTIONS;
  const products = AUTHORITATIVE_MENU_ITEMS;
  const seatingInventory = DEFAULT_SEATING_INVENTORY;
  const settings = DEFAULT_CAFE_SETTINGS;
  const loadingCatalog = false;
  const catalogError = null;
  const whatsappMode: 'whatsapp_cloud_api' | 'click_to_chat_fallback' = 'click_to_chat_fallback';

  const [cart, setCart] = useState<CartItem[]>(() => loadStoredCart());
  const [isCartOpen, setCartOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // External store for per-card quantity reads: adding 1 item only re-renders THAT 1 ProductCard, not all 202
  const qtyMapRef = useRef<Map<string, number>>(
    new Map(cart.map((line) => [line.lineKey, line.quantity])),
  );
  const qtyListenersRef = useRef<Set<() => void>>(new Set());

  const cartQtyStore = useMemo<CartQuantityStore>(
    () => ({
      getQty: (lineKey: string) => qtyMapRef.current.get(lineKey) ?? 0,
      subscribe: (listener: () => void) => {
        qtyListenersRef.current.add(listener);
        return () => {
          qtyListenersRef.current.delete(listener);
        };
      },
      syncCart: (items: CartItem[]) => {
        qtyMapRef.current = new Map(items.map((line) => [line.lineKey, line.quantity]));
        qtyListenersRef.current.forEach((listener) => listener());
      },
    }),
    [],
  );

  useEffect(() => {
    cartQtyStore.syncCart(cart);
  }, [cart, cartQtyStore]);

  const pushToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, tone, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', to);
      setCurrentPath(to);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persist active cart across browsing; purge storage immediately whenever cart is empty
  useEffect(() => {
    try {
      if (cart.length === 0) {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [cart]);

  const refreshBootstrap = useCallback(async () => {
    // Pure static frontend catalog — no backend API calls required
  }, []);

  const unavailableCartItems = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return cart.filter((line) => {
      const prod = byId.get(line.productId);
      return !prod || !prod.available;
    });
  }, [cart, products]);

  const addToCart = useCallback(
    (
      product: MenuItem,
      options?: { selectedSize?: PizzaSize; selectedComboOption?: string },
    ): boolean => {
      if (!product.available) {
        pushToast(`${product.name} is currently unavailable.`, 'warning');
        return false;
      }

      const selectedSize: PizzaSize | undefined = product.isPizza
        ? options?.selectedSize ?? 'Medium'
        : undefined;

      if (
        product.isCombo &&
        product.comboDrinkOptions &&
        product.comboDrinkOptions.length > 0
      ) {
        const chosen = options?.selectedComboOption?.trim();
        if (!chosen || !product.comboDrinkOptions.includes(chosen)) {
          pushToast(`Please choose a drink option for ${product.name}.`, 'warning');
          return false;
        }
      }

      const selectedComboOption =
        product.isCombo && options?.selectedComboOption
          ? options.selectedComboOption
          : undefined;

      const lineKey = buildCartLineKey(product.id, selectedSize, selectedComboOption);
      const unitPrice = calculateProductUnitPrice(product, selectedSize);
      const displayName = getDisplayProductName(product, selectedSize);

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.lineKey === lineKey);
        if (existingIndex >= 0) {
          const updated = [...prev];
          const existing = updated[existingIndex];
          if (existing.quantity >= 50) return prev;
          updated[existingIndex] = {
            ...existing,
            unitPrice,
            quantity: existing.quantity + 1,
          };
          return updated;
        }
        return [
          ...prev,
          {
            lineKey,
            productId: product.id,
            name: displayName,
            categoryId: product.categoryId,
            subsectionId: product.subsectionId,
            unitPrice,
            quantity: 1,
            selectedSize,
            selectedComboOption,
            comboContents: product.comboContents,
          },
        ];
      });

      pushToast(`Added ${displayName} to your order`, 'success');
      return true;
    },
    [pushToast],
  );

  const updateLineQuantity = useCallback(
    (lineKey: string, delta: number) => {
      setCart((prev) => {
        const target = prev.find((item) => item.lineKey === lineKey);
        if (!target) return prev;
        const nextQty = target.quantity + delta;
        if (nextQty <= 0) {
          pushToast(`Removed ${target.name} from your order`, 'info');
          const next = prev.filter((item) => item.lineKey !== lineKey);
          if (next.length === 0) purgeStoredCart();
          return next;
        }
        if (nextQty > 50) return prev;
        return prev.map((item) =>
          item.lineKey === lineKey ? { ...item, quantity: nextQty } : item,
        );
      });
    },
    [pushToast],
  );

  const removeCartLine = useCallback(
    (lineKey: string) => {
      setCart((prev) => {
        const target = prev.find((item) => item.lineKey === lineKey);
        if (target) {
          pushToast(`Removed ${target.name} from your order`, 'info');
        }
        const next = prev.filter((item) => item.lineKey !== lineKey);
        if (next.length === 0) purgeStoredCart();
        return next;
      });
    },
    [pushToast],
  );

  const clearCart = useCallback(() => {
    // Synchronously purge persistent storage BEFORE/WITH state reset so page refresh never restores old items
    purgeStoredCart();
    qtyMapRef.current = new Map();
    qtyListenersRef.current.forEach((listener) => listener());
    setCart([]);
  }, []);

  const getQuantityForProduct = useCallback(
    (
      productId: string,
      selectedSize?: PizzaSize,
      selectedComboOption?: string,
    ): number => {
      const lineKey = buildCartLineKey(productId, selectedSize, selectedComboOption);
      return cart.find((item) => item.lineKey === lineKey)?.quantity ?? 0;
    },
    [cart],
  );

  const cartTotals = useMemo(() => calculateCartTotals(cart), [cart]);

  const actionsValue = useMemo<CafeActionsValue>(
    () => ({
      addToCart,
      updateLineQuantity,
    }),
    [addToCart, updateLineQuantity],
  );

  const value = useMemo<CafeContextValue>(
    () => ({
      currentPath,
      navigate,
      loadingCatalog,
      catalogError,
      categories,
      subsections,
      products,
      seatingInventory,
      settings,
      whatsappMode,
      refreshBootstrap,
      cart,
      cartTotals,
      unavailableCartItems,
      isCartOpen,
      setCartOpen,
      isCheckoutOpen,
      setCheckoutOpen,
      addToCart,
      updateLineQuantity,
      removeCartLine,
      clearCart,
      getQuantityForProduct,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      currentPath,
      navigate,
      loadingCatalog,
      catalogError,
      categories,
      subsections,
      products,
      seatingInventory,
      settings,
      whatsappMode,
      refreshBootstrap,
      cart,
      cartTotals,
      unavailableCartItems,
      isCartOpen,
      isCheckoutOpen,
      addToCart,
      updateLineQuantity,
      removeCartLine,
      clearCart,
      getQuantityForProduct,
      toasts,
      pushToast,
      dismissToast,
    ],
  );

  return (
    <CartQuantityStoreContext.Provider value={cartQtyStore}>
      <CafeActionsContext.Provider value={actionsValue}>
        <CafeContext.Provider value={value}>{children}</CafeContext.Provider>
      </CafeActionsContext.Provider>
    </CartQuantityStoreContext.Provider>
  );
};

export function useCafe(): CafeContextValue {
  const ctx = useContext(CafeContext);
  if (!ctx) {
    throw new Error('useCafe must be used within CafeProvider');
  }
  return ctx;
}

export function useCafeCartActions(): CafeActionsValue {
  const ctx = useContext(CafeActionsContext);
  if (!ctx) {
    throw new Error('useCafeCartActions must be used within CafeProvider');
  }
  return ctx;
}

export function useProductLineQuantity(lineKey: string): number {
  const store = useContext(CartQuantityStoreContext);
  if (!store) {
    throw new Error('useProductLineQuantity must be used within CafeProvider');
  }
  return useSyncExternalStore(
    store.subscribe,
    () => store.getQty(lineKey),
    () => 0,
  );
}
