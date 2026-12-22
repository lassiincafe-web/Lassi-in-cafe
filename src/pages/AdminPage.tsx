import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import {
  Check,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  auth,
  authFetch,
  db,
  handleFirestoreError,
  logOut,
  OperationType,
  signInWithGoogle,
} from '../lib/firebase.ts';
import { useCafe } from '../context/CafeContext.tsx';
import {
  format24hTo12h,
  formatInr,
  formatIsoDateToDisplay,
} from '../shared/orderUtils.ts';
import type {
  CafeSettings,
  CategoryId,
  MenuItem,
  OrderRecord,
  OrderStatus,
  SeatingOption,
} from '../shared/types.ts';

interface AdminMetrics {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalUnitsOrdered: number;
  completedOrderValue: number;
  activePipelineValue: number;
}

interface WhatsAppConfigSummary {
  cloudApiConfigured: boolean;
  hasAccessToken: boolean;
  hasPhoneNumberId: boolean;
  hasTemplateName: boolean;
  templateName: string | null;
  mode: 'whatsapp_cloud_api' | 'click_to_chat_fallback';
  recipients: Array<{ index: 1 | 2 | 3; label: string; phone: string }>;
}

interface DashboardPayload {
  metrics: AdminMetrics;
  orders: OrderRecord[];
  products: MenuItem[];
  seatingInventory: SeatingOption[];
  settings: CafeSettings;
  whatsappConfig: WhatsAppConfigSummary;
}

export const AdminPage: React.FC = () => {
  const { categories, subsections, refreshBootstrap, pushToast } = useCafe();
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'seating' | 'settings'>('orders');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [editingNoteOrderId, setEditingNoteOrderId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Menu management state
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState<'all' | CategoryId>('all');
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState<CategoryId>('drinking-items');
  const [newProdSub, setNewProdSub] = useState('drinking-lassi');
  const [newProdPrice, setNewProdPrice] = useState('');

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<CafeSettings | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/dashboard');
      const data = (await res.json().catch(() => ({}))) as DashboardPayload & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      setDashboard(data);
      setSettingsDraft(data.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      void loadDashboard();
    } else if (authReady && !user) {
      setDashboard(null);
    }
  }, [authReady, user, loadDashboard]);

  const handleUpdateOrder = async (
    orderId: string,
    updates: { orderStatus?: OrderStatus; internalNotes?: string },
  ) => {
    try {
      const res = await authFetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: OrderRecord;
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error ?? 'Failed to update order.');
      }

      // Persist snapshot to Firestore for cloud backup
      try {
        await setDoc(doc(db, 'orders', data.order.orderId), {
          orderId: data.order.orderId,
          customerName: data.order.customerName,
          customerPhone: data.order.customerPhone,
          orderDate: data.order.orderDate,
          orderTime: data.order.orderTime,
          visitDate: data.order.visitDate,
          visitTime: data.order.visitTime,
          seatingId: data.order.seatingId,
          seatingName: data.order.seatingName,
          totalUnits: data.order.totalUnits,
          distinctProducts: data.order.distinctProducts,
          grandTotal: data.order.grandTotal,
          orderStatus: data.order.orderStatus,
          internalNotes: data.order.internalNotes ?? '',
          createdAtIso: data.order.createdAtIso,
        });
      } catch (fsErr) {
        if (fsErr instanceof Error && fsErr.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(fsErr, OperationType.WRITE, `orders/${data.order.orderId}`);
        }
      }

      pushToast(`Order ${orderId} updated`, 'success');
      setEditingNoteOrderId(null);
      await loadDashboard();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleRetryWhatsApp = async (orderId: string) => {
    try {
      const res = await authFetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/retry-whatsapp`,
        { method: 'POST' },
      );
      if (!res.ok) throw new Error('Retry request failed.');
      pushToast(`Notification attempt refreshed for ${orderId}`, 'info');
      await loadDashboard();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Retry failed', 'error');
    }
  };

  const handleUpdateProduct = async (
    product: MenuItem,
    patch: Partial<Pick<MenuItem, 'name' | 'price' | 'available' | 'imageUrl'>>,
  ) => {
    try {
      const res = await authFetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      const data = (await res.json().catch(() => ({}))) as {
        product?: MenuItem;
        error?: string;
      };
      if (!res.ok || !data.product) {
        throw new Error(data.error ?? 'Could not update product.');
      }

      try {
        await setDoc(doc(db, 'catalog_overrides', data.product.id), {
          productId: data.product.id,
          name: data.product.name,
          price: data.product.price,
          available: data.product.available,
          ...(data.product.imageUrl ? { imageUrl: data.product.imageUrl } : {}),
          updatedAt: new Date().toISOString(),
        });
      } catch (fsErr) {
        if (fsErr instanceof Error && fsErr.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(fsErr, OperationType.WRITE, `catalog_overrides/${data.product.id}`);
        }
      }

      pushToast(`Saved ${data.product.name}`, 'success');
      await Promise.all([loadDashboard(), refreshBootstrap()]);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Product update failed', 'error');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Math.round(Number(newProdPrice));
    if (!newProdName.trim() || !Number.isFinite(priceNum) || priceNum < 1) {
      pushToast('Enter a valid product name and INR price.', 'warning');
      return;
    }
    try {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name: newProdName.trim(),
          categoryId: newProdCat,
          subsectionId: newProdSub,
          price: priceNum,
          available: true,
        }),
      });
      if (!res.ok) throw new Error('Could not add product.');
      setNewProdName('');
      setNewProdPrice('');
      pushToast('Added new menu item', 'success');
      await Promise.all([loadDashboard(), refreshBootstrap()]);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Add product failed', 'error');
    }
  };

  const handleUpdateSeating = async (
    seat: SeatingOption,
    patch: Partial<Pick<SeatingOption, 'displayName' | 'active' | 'availabilityNote'>>,
  ) => {
    try {
      const res = await authFetch(`/api/admin/seating/${encodeURIComponent(seat.seatingId)}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      const data = (await res.json().catch(() => ({}))) as {
        seating?: SeatingOption;
        error?: string;
      };
      if (!res.ok || !data.seating) {
        throw new Error(data.error ?? 'Failed to update seating.');
      }

      try {
        await setDoc(doc(db, 'seating_options', data.seating.seatingId), {
          seatingId: data.seating.seatingId,
          displayName: data.seating.displayName,
          active: data.seating.active,
          availabilityNote: data.seating.availabilityNote ?? '',
          displayOrder: data.seating.displayOrder,
          updatedAt: new Date().toISOString(),
        });
      } catch (fsErr) {
        if (fsErr instanceof Error && fsErr.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(fsErr, OperationType.WRITE, `seating_options/${data.seating.seatingId}`);
        }
      }

      pushToast(`Updated ${data.seating.displayName}`, 'success');
      await Promise.all([loadDashboard(), refreshBootstrap()]);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Seating update failed', 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsDraft),
      });
      const data = (await res.json().catch(() => ({}))) as {
        settings?: CafeSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        throw new Error(data.error ?? 'Failed to save settings.');
      }

      try {
        await setDoc(doc(db, 'cafe_settings', 'main'), {
          openingTime: data.settings.openingTime,
          closingTime: data.settings.closingTime,
          contactPhone: data.settings.contactPhone,
          googleReviewsUrl: data.settings.googleReviewsUrl,
          googleMapsUrl: data.settings.googleMapsUrl,
          updatedAt: new Date().toISOString(),
        });
      } catch (fsErr) {
        if (fsErr instanceof Error && fsErr.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(fsErr, OperationType.WRITE, 'cafe_settings/main');
        }
      }

      pushToast('Café settings updated', 'success');
      await Promise.all([loadDashboard(), refreshBootstrap()]);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const filteredOrders = useMemo(() => {
    if (!dashboard) return [];
    const q = orderSearch.trim().toLowerCase();
    return dashboard.orders.filter((ord) => {
      if (statusFilter !== 'all' && ord.orderStatus !== statusFilter) return false;
      if (dateFilter && ord.visitDate !== dateFilter && ord.orderDate !== formatIsoDateToDisplay(dateFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        ord.orderId.toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [dashboard, orderSearch, statusFilter, dateFilter]);

  const filteredProducts = useMemo(() => {
    if (!dashboard) return [];
    const q = menuSearch.trim().toLowerCase();
    return dashboard.products.filter((p) => {
      if (menuCatFilter !== 'all' && p.categoryId !== menuCatFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    });
  }, [dashboard, menuSearch, menuCatFilter]);

  if (!authReady) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#B99559] mx-auto" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="rounded-2xl bg-[#171310] text-[#F8F3E9] border border-[#D6B779]/30 p-8 text-center space-y-5 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-[#241912] border border-[#D6B779]/40 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-[#D6B779]" />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.18em] text-[#D6B779] font-semibold">
              Private Administrative Console
            </p>
            <h1 className="font-display text-3xl font-semibold">
              Lassi n Café Management
            </h1>
            <p className="text-sm text-[#EEE4D3]/80 leading-relaxed">
              Sign in with your authorized Google management account to view customer orders,
              manage menu availability, configure seating, and monitor notifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full min-h-[46px] rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] font-semibold text-xs uppercase tracking-[0.12em] transition-colors"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-8 text-center space-y-4">
          <ShieldCheck className="w-8 h-8 text-[#9B2C2C] mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#171310]">
            Administrator Verification Required
          </h1>
          <p className="text-sm text-[#452D20]">{error}</p>
          <p className="text-xs text-[#A99B8A]">Signed in as: {user.email}</p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="px-4 py-2 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => void logOut()}
              className="px-4 py-2 rounded-md border border-[#D9CBB6] text-xs font-semibold uppercase text-[#352419]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const subOptionsForNewCat = subsections.filter((s) => s.categoryId === newProdCat);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D9CBB6] pb-5">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#B99559] font-semibold">
            Private Owner Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171310]">
            Lassi n Café Administration
          </h1>
          <p className="text-xs text-[#452D20] mt-1">
            Signed in as <span className="font-medium">{user.email}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#D9CBB6] bg-[#FFFDF9] text-xs font-semibold text-[#352419] hover:bg-[#EEE4D3]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void logOut()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      {dashboard && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Total Orders', value: dashboard.metrics.totalOrders },
            { label: "Today's Orders", value: dashboard.metrics.todayOrders },
            { label: 'Pending', value: dashboard.metrics.pendingOrders },
            { label: 'Accepted', value: dashboard.metrics.acceptedOrders },
            { label: 'Completed', value: dashboard.metrics.completedOrders },
            { label: 'Cancelled', value: dashboard.metrics.cancelledOrders },
            { label: 'Total Units', value: dashboard.metrics.totalUnitsOrdered },
            {
              label: 'Completed Value',
              value: formatInr(dashboard.metrics.completedOrderValue),
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-3.5 space-y-1"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#A99B8A] font-medium">
                {kpi.label}
              </p>
              <p className="font-mono text-lg font-semibold text-[#171310] tabular-nums">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#D9CBB6] pb-3">
        {(
          [
            { id: 'orders', label: 'Orders & Notifications' },
            { id: 'menu', label: 'Menu Catalog' },
            { id: 'seating', label: 'Seating Inventory' },
            { id: 'settings', label: 'Settings & WhatsApp' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
              activeTab === tab.id
                ? 'bg-[#171310] text-[#D6B779]'
                : 'bg-[#EEE4D3] text-[#352419] hover:bg-[#D9CBB6]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ORDERS */}
      {dashboard && activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 text-[#A99B8A] absolute left-3 top-3" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by Order ID, customer name, or mobile..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-md bg-white border border-[#D9CBB6] text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <select
                aria-label="Filter by order status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
                className="w-full min-h-[40px] px-3 rounded-md bg-white border border-[#D9CBB6] text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <input
                type="date"
                aria-label="Filter by date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-md bg-white border border-[#D9CBB6] text-sm"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-10 text-center space-y-2">
              <h2 className="font-display text-2xl font-semibold text-[#171310]">
                No Orders Found
              </h2>
              <p className="text-sm text-[#452D20]">
                {dashboard.orders.length === 0
                  ? 'Customer orders placed from the menu will appear here immediately.'
                  : 'Try clearing your search or status filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#EEE4D3] pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-[#171310]">
                          {ord.orderId}
                        </span>
                        <span className="text-xs text-[#A99B8A]">·</span>
                        <span className="text-sm font-semibold text-[#352419]">
                          {ord.customerName}
                        </span>
                        <span className="text-xs text-[#A99B8A]">·</span>
                        <span className="font-mono text-xs text-[#452D20] tabular-nums">
                          {ord.customerPhone}
                        </span>
                      </div>
                      <p className="text-xs text-[#452D20] tabular-nums">
                        Created: {ord.orderDate} {ord.orderTime} · Visit:{' '}
                        {formatIsoDateToDisplay(ord.visitDate)} {format24hTo12h(ord.visitTime)} ·{' '}
                        Seating: <strong>{ord.seatingName}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-[#171310] tabular-nums mr-2">
                        {formatInr(ord.grandTotal)}
                      </span>
                      <select
                        aria-label={`Order status for ${ord.orderId}`}
                        value={ord.orderStatus}
                        onChange={(e) =>
                          void handleUpdateOrder(ord.orderId, {
                            orderStatus: e.target.value as OrderStatus,
                          })
                        }
                        className="min-h-[36px] px-2.5 rounded-md border border-[#B99559] bg-[#F8F3E9] text-xs font-semibold uppercase"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleRetryWhatsApp(ord.orderId)}
                        className="px-3 py-2 rounded-md border border-[#D9CBB6] text-xs font-semibold text-[#352419] hover:bg-[#EEE4D3]"
                      >
                        Retry WhatsApp
                      </button>
                    </div>
                  </div>

                  {/* Items & Notification status */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-2">
                      <p className="text-[11px] uppercase tracking-wider text-[#A99B8A] font-semibold">
                        Order Items ({ord.totalUnits} units · {ord.distinctProducts} items)
                      </p>
                      <ul className="text-xs space-y-1.5 text-[#171310]">
                        {ord.items.map((item, idx) => (
                          <li key={`${item.productId}_${idx}`} className="flex justify-between gap-2">
                            <span>
                              {item.quantity}× {item.productName}
                              {item.selectedComboOption
                                ? ` (${item.selectedComboOption})`
                                : ''}
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatInr(item.lineSubtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-5 space-y-2">
                      <p className="text-[11px] uppercase tracking-wider text-[#A99B8A] font-semibold">
                        WhatsApp Recipients
                      </p>
                      <div className="space-y-1 text-xs">
                        {ord.notifications.map((n) => (
                          <div
                            key={n.recipientIndex}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="font-mono text-[#452D20]">{n.recipientPhone}</span>
                            <span className="uppercase text-[11px] font-semibold text-[#B99559]">
                              {n.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Internal Notes */}
                      <div className="pt-2 border-t border-[#EEE4D3]">
                        {editingNoteOrderId === ord.orderId ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Add internal note..."
                              className="flex-1 px-2.5 py-1.5 rounded border border-[#D9CBB6] text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void handleUpdateOrder(ord.orderId, { internalNotes: noteDraft })
                              }
                              className="px-2.5 py-1.5 rounded bg-[#171310] text-[#E7D4A7] text-xs font-semibold"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteOrderId(ord.orderId);
                              setNoteDraft(ord.internalNotes ?? '');
                            }}
                            className="text-xs text-[#B99559] hover:underline"
                          >
                            {ord.internalNotes
                              ? `Note: ${ord.internalNotes} (Edit)`
                              : '+ Add Internal Note'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MENU MANAGEMENT */}
      {dashboard && activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Add New Product */}
          <form
            onSubmit={handleAddProduct}
            className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-5 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#171310]">
              Add Custom Menu Item
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                placeholder="Product name"
                className="sm:col-span-4 min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
              />
              <select
                value={newProdCat}
                onChange={(e) => {
                  const cat = e.target.value as CategoryId;
                  setNewProdCat(cat);
                  const firstSub = subsections.find((s) => s.categoryId === cat);
                  if (firstSub) setNewProdSub(firstSub.id);
                }}
                className="sm:col-span-3 min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.displayName}
                  </option>
                ))}
              </select>
              <select
                value={newProdSub}
                onChange={(e) => setNewProdSub(e.target.value)}
                className="sm:col-span-3 min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
              >
                {subOptionsForNewCat.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}. {s.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={newProdPrice}
                onChange={(e) => setNewProdPrice(e.target.value)}
                placeholder="₹ Price"
                className="sm:col-span-2 min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.08em]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </form>

          {/* Filter & Edit Products */}
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search products by name..."
              className="flex-1 min-h-[40px] px-3 rounded-md bg-white border border-[#D9CBB6] text-sm"
            />
            <select
              value={menuCatFilter}
              onChange={(e) => setMenuCatFilter(e.target.value as 'all' | CategoryId)}
              className="min-h-[40px] px-3 rounded-md bg-white border border-[#D9CBB6] text-sm"
            >
              <option value="all">All Categories ({dashboard.products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EEE4D3] text-xs uppercase tracking-wider text-[#352419]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price (₹)</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Custom Photo URL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE4D3]">
                {filteredProducts.map((prod) => (
                  <ProductAdminRow
                    key={prod.id}
                    product={prod}
                    onSave={handleUpdateProduct}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SEATING INVENTORY */}
      {dashboard && activeTab === 'seating' && (
        <div className="space-y-4">
          <div className="rounded-lg bg-[#EEE4D3] border border-[#D9CBB6] p-4 text-xs sm:text-sm text-[#352419]">
            All 11 configured seating entries are managed below (Cabinet 4 and Cabinet 5 are
            excluded per business inventory). Confirm final availability rules before public
            launch.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboard.seatingInventory.map((seat) => (
              <SeatingAdminCard
                key={seat.seatingId}
                seat={seat}
                onSave={handleUpdateSeating}
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS & WHATSAPP */}
      {dashboard && activeTab === 'settings' && settingsDraft && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#171310]">
              Operating Hours &amp; Contact Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#352419] mb-1">
                  Opening Time (24h)
                </label>
                <input
                  type="time"
                  value={settingsDraft.openingTime}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, openingTime: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
                />
                <p className="text-[11px] text-[#A99B8A] mt-1">
                  Displays as {format24hTo12h(settingsDraft.openingTime)}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#352419] mb-1">
                  Closing Time (24h)
                </label>
                <input
                  type="time"
                  value={settingsDraft.closingTime}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, closingTime: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
                />
                <p className="text-[11px] text-[#A99B8A] mt-1">
                  Displays as {format24hTo12h(settingsDraft.closingTime)}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#352419] mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={settingsDraft.contactPhone}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })
                }
                className="w-full min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#352419] mb-1">
                Google Reviews URL
              </label>
              <input
                type="url"
                value={settingsDraft.googleReviewsUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, googleReviewsUrl: e.target.value })
                }
                className="w-full min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#352419] mb-1">
                Google Maps Destination URL
              </label>
              <input
                type="url"
                value={settingsDraft.googleMapsUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, googleMapsUrl: e.target.value })
                }
                className="w-full min-h-[40px] px-3 rounded-md border border-[#D9CBB6] bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-[#171310] text-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.1em]"
            >
              Save Settings
            </button>
          </form>

          <div className="lg:col-span-5 rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#171310]">
              WhatsApp Integration Status
            </h2>
            <div className="rounded-lg bg-[#F8F3E9] border border-[#D9CBB6] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#171310]">
                Active Mode:{' '}
                <span className="text-[#B99559] uppercase">
                  {dashboard.whatsappConfig.cloudApiConfigured
                    ? 'WhatsApp Business Cloud API'
                    : 'Click-to-Chat Fallback (Credentials Pending)'}
                </span>
              </p>
              <p className="text-[#452D20]">
                WHATSAPP_ACCESS_TOKEN:{' '}
                {dashboard.whatsappConfig.hasAccessToken ? 'Configured' : 'Not configured'}
              </p>
              <p className="text-[#452D20]">
                WHATSAPP_PHONE_NUMBER_ID:{' '}
                {dashboard.whatsappConfig.hasPhoneNumberId ? 'Configured' : 'Not configured'}
              </p>
              <p className="text-[#452D20]">
                WHATSAPP_TEMPLATE_NAME:{' '}
                {dashboard.whatsappConfig.hasTemplateName
                  ? dashboard.whatsappConfig.templateName
                  : 'Optional / Not configured'}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#352419]">
                Designated Business Recipients (3)
              </p>
              {dashboard.whatsappConfig.recipients.map((r) => (
                <div
                  key={r.index}
                  className="flex items-center justify-between text-xs border-b border-[#EEE4D3] pb-1.5"
                >
                  <span className="text-[#452D20]">{r.label}</span>
                  <span className="font-mono font-semibold text-[#171310]">{r.phone}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ProductAdminRow: React.FC<{
  product: MenuItem;
  onSave: (
    product: MenuItem,
    patch: Partial<Pick<MenuItem, 'name' | 'price' | 'available' | 'imageUrl'>>,
  ) => Promise<void>;
}> = ({ product, onSave }) => {
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [imageUrl, setImageUrl] = useState(product.imageUrl ?? '');

  return (
    <tr>
      <td className="px-4 py-2.5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full min-w-[180px] px-2.5 py-1.5 rounded border border-[#D9CBB6] text-xs"
        />
      </td>
      <td className="px-4 py-2.5">
        <input
          type="number"
          min={0}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-24 px-2.5 py-1.5 rounded border border-[#D9CBB6] text-xs font-mono"
        />
      </td>
      <td className="px-4 py-2.5">
        <button
          type="button"
          onClick={() => void onSave(product, { available: !product.available })}
          className={`px-3 py-1.5 rounded text-xs font-semibold ${
            product.available
              ? 'bg-[#4E7A51]/15 text-[#2F5232]'
              : 'bg-[#9B2C2C]/15 text-[#742020]'
          }`}
        >
          {product.available ? 'Available' : 'Unavailable'}
        </button>
      </td>
      <td className="px-4 py-2.5 flex items-center gap-2">
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Optional https://..."
          className="w-44 px-2.5 py-1.5 rounded border border-[#D9CBB6] text-xs"
        />
        <button
          type="button"
          onClick={() =>
            void onSave(product, {
              name: name.trim(),
              price: Math.round(Number(price)),
              imageUrl: imageUrl.trim() || undefined,
            })
          }
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#171310] text-[#E7D4A7] text-xs font-semibold"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Save</span>
        </button>
      </td>
    </tr>
  );
};

const SeatingAdminCard: React.FC<{
  seat: SeatingOption;
  onSave: (
    seat: SeatingOption,
    patch: Partial<Pick<SeatingOption, 'displayName' | 'active' | 'availabilityNote'>>,
  ) => Promise<void>;
}> = ({ seat, onSave }) => {
  const [displayName, setDisplayName] = useState(seat.displayName);
  const [note, setNote] = useState(seat.availabilityNote ?? '');

  return (
    <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#A99B8A]">{seat.seatingId}</span>
        <button
          type="button"
          onClick={() => void onSave(seat, { active: !seat.active })}
          className={`px-3 py-1 rounded text-xs font-semibold ${
            seat.active
              ? 'bg-[#4E7A51]/15 text-[#2F5232]'
              : 'bg-[#9B2C2C]/15 text-[#742020]'
          }`}
        >
          {seat.active ? 'Active' : 'Disabled'}
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Display Name"
          className="px-3 py-2 rounded border border-[#D9CBB6] text-sm"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Availability / schedule note"
          className="px-3 py-2 rounded border border-[#D9CBB6] text-sm"
        />
      </div>
      <button
        type="button"
        onClick={() =>
          void onSave(seat, {
            displayName: displayName.trim(),
            availabilityNote: note.trim(),
          })
        }
        className="px-3.5 py-1.5 rounded bg-[#171310] text-[#E7D4A7] text-xs font-semibold"
      >
        Save Seating
      </button>
    </div>
  );
};
