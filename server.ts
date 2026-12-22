import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  MENU_CATEGORIES,
  MENU_SUBSECTIONS,
} from './src/shared/menuData.ts';
import {
  calculateProductUnitPrice,
  formatWhatsAppOrderReceipt,
  getDisplayProductName,
  getKolkataTimestampParts,
  getSubsectionName,
  isTimeWithinBusinessHours,
  normalizeIndianMobile,
} from './src/shared/orderUtils.ts';
import type {
  CartItem,
  MenuItem,
  OrderItemSnapshot,
  OrderRecord,
  PizzaSize,
} from './src/shared/types.ts';
import {
  computeAdminMetrics,
  generateConfirmationToken,
  getMergedCatalog,
  hashAccessToken,
  mutateStore,
  readStore,
  updateOrderNotificationStatusByProviderId,
  validateStatusTransition,
} from './src/server/store.ts';
import {
  dispatchOrderNotifications,
  getWhatsAppConfigStatus,
} from './src/server/whatsapp.ts';

interface AuthRequest extends Request {
  adminUser?: DecodedIdToken;
}

const DEFAULT_ADMIN_EMAILS = ['lassiincafe@gmail.com'];

function getAuthorizedAdminEmails(): Set<string> {
  const configured = (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...configured]);
}

const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email ?? '').toLowerCase();
    const authorizedEmails = getAuthorizedAdminEmails();
    if (!decoded.email_verified || !authorizedEmails.has(email)) {
      res.status(403).json({ error: 'Forbidden: This account is not authorized for cafe administration.' });
      return;
    }
    req.adminUser = decoded;
    next();
  } catch (error) {
    console.error('Admin token verification failed:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
};

// Simple sliding-window rate limiter for order submission
const orderRateBuckets = new Map<string, number[]>();
function checkOrderRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 20;
  const timestamps = (orderRateBuckets.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    orderRateBuckets.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  orderRateBuckets.set(ip, timestamps);
  return true;
}

function generateOrderId(dateDisplay: string): string {
  const compactDate = dateDisplay.split('-').reverse().join('');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `LNC-${compactDate}-${suffix}`;
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Lightweight gzip compression for JSON API payloads (cuts /api/bootstrap ~80% on 3G/4G mobile)
  app.use((req, res, next) => {
    const acceptEncoding = req.headers['accept-encoding'] ?? '';
    if (!/\bgzip\b/i.test(acceptEncoding)) {
      next();
      return;
    }
    const origJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const jsonStr = JSON.stringify(body);
      if (jsonStr.length < 1024) {
        return origJson(body);
      }
      const compressed = zlib.gzipSync(jsonStr, { level: 6 });
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Length', String(compressed.length));
      return res.send(compressed);
    }) as typeof res.json;
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timezone: 'Asia/Kolkata' });
  });

  // SEO endpoints
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env['APP_URL'] ||
      `${req.protocol}://${req.get('host') ?? 'localhost:3000'}`;
    res
      .type('text/plain')
      .send(
        [
          'User-agent: *',
          'Allow: /',
          'Disallow: /admin',
          'Disallow: /api/',
          `Sitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml`,
        ].join('\n'),
      );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (
      process.env['APP_URL'] ||
      `${req.protocol}://${req.get('host') ?? 'localhost:3000'}`
    ).replace(/\/$/, '');
    const urls = ['/', '/menu', '/about'];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) => `  <url><loc>${baseUrl}${u}</loc><changefreq>weekly</changefreq></url>`,
      ),
      '</urlset>',
    ].join('\n');
    res.type('application/xml').send(xml);
  });

  // Public bootstrap data (never exposes private orders or API secrets)
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      const store = await readStore();
      const catalog = getMergedCatalog(store);
      res.json({
        categories: MENU_CATEGORIES,
        subsections: MENU_SUBSECTIONS,
        products: catalog,
        seatingInventory: store.seatingInventory.sort(
          (a, b) => a.displayOrder - b.displayOrder,
        ),
        settings: store.settings,
        whatsapp: {
          mode: getWhatsAppConfigStatus().mode,
          cloudApiConfigured: getWhatsAppConfigStatus().cloudApiConfigured,
          recipientCount: 3,
        },
      });
    } catch (error) {
      console.error('Bootstrap error:', error);
      res.status(500).json({ error: 'Unable to load cafe catalog.' });
    }
  });

  // Customer order submission with full server-side validation and authoritative pricing
  app.post('/api/orders', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkOrderRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many order attempts from this device. Please wait a few minutes and try again.',
      });
      return;
    }

    try {
      const body = req.body as {
        customerName?: unknown;
        customerPhone?: unknown;
        visitDate?: unknown;
        visitTime?: unknown;
        seatingId?: unknown;
        idempotencyKey?: unknown;
        items?: unknown;
      };

      const customerName =
        typeof body.customerName === 'string' ? body.customerName.trim() : '';
      const rawPhone =
        typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
      const visitDate =
        typeof body.visitDate === 'string' ? body.visitDate.trim() : '';
      const visitTime =
        typeof body.visitTime === 'string' ? body.visitTime.trim() : '';
      const seatingId =
        typeof body.seatingId === 'string' ? body.seatingId.trim() : '';
      const idempotencyKey =
        typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim().length >= 8
          ? body.idempotencyKey.trim().slice(0, 128)
          : crypto.randomUUID();
      const submittedItems = Array.isArray(body.items) ? body.items : [];

      const fieldErrors: Record<string, string> = {};

      if (customerName.length < 2 || customerName.length > 100) {
        fieldErrors.customerName = 'Please enter your full name (2–100 characters).';
      }

      const phoneCheck = normalizeIndianMobile(rawPhone);
      if (!phoneCheck.valid) {
        fieldErrors.customerPhone =
          'Please enter a valid 10-digit Indian mobile number.';
      }

      const store = await readStore();
      const kolkataNow = getKolkataTimestampParts();

      if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
        fieldErrors.visitDate = 'Please select a valid visit date.';
      } else if (visitDate < kolkataNow.isoDateLocal) {
        fieldErrors.visitDate = 'Visit date cannot be in the past.';
      }

      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(visitTime)) {
        fieldErrors.visitTime = 'Please select a valid visit time.';
      } else if (!isTimeWithinBusinessHours(visitTime, store.settings)) {
        fieldErrors.visitTime = `Visit time must be within café operating hours (${store.settings.openingTime}–${store.settings.closingTime}).`;
      }

      const seatingOption = store.seatingInventory.find(
        (s) => s.seatingId === seatingId && s.active,
      );
      if (!seatingOption) {
        fieldErrors.seatingId = 'Please select an available seating option.';
      }

      if (submittedItems.length === 0) {
        fieldErrors.items = 'Your order cart is empty.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        res.status(400).json({
          error: 'Please review the highlighted order details.',
          fieldErrors,
        });
        return;
      }

      // Check idempotency before creating a duplicate order
      const existingEntry = store.orders.find(
        (entry) => entry.order.idempotencyKey === idempotencyKey,
      );
      if (existingEntry) {
        const freshToken = generateConfirmationToken();
        await mutateStore((s) => {
          const target = s.orders.find(
            (e) => e.order.orderId === existingEntry.order.orderId,
          );
          if (target) {
            target.accessTokenHash = hashAccessToken(freshToken);
          }
        });
        res.status(200).json({
          order: existingEntry.order,
          accessToken: freshToken,
          deduplicated: true,
        });
        return;
      }

      // Recompute every item price, subtotal, and validation strictly from authoritative server catalog
      const catalog = getMergedCatalog(store);
      const catalogById = new Map<string, MenuItem>(catalog.map((p) => [p.id, p]));

      const snapshots: OrderItemSnapshot[] = [];
      let totalUnits = 0;
      let grandTotal = 0;

      for (const rawItem of submittedItems as Partial<CartItem>[]) {
        const productId = typeof rawItem?.productId === 'string' ? rawItem.productId : '';
        const product = catalogById.get(productId);
        if (!product) {
          res.status(400).json({
            error: `Invalid product reference (${productId || 'unknown'}). Please refresh your menu and try again.`,
          });
          return;
        }
        if (!product.available) {
          res.status(409).json({
            error: `"${product.name}" is currently unavailable. Please remove it from your cart before submitting.`,
            unavailableProductId: product.id,
          });
          return;
        }

        const qty = Number(rawItem?.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
          res.status(400).json({
            error: `Quantity for "${product.name}" must be between 1 and 50.`,
          });
          return;
        }

        let selectedSize: PizzaSize | undefined;
        if (product.isPizza) {
          if (rawItem?.selectedSize !== 'Medium' && rawItem?.selectedSize !== 'Large') {
            res.status(400).json({
              error: `Please select Medium or Large size for "${product.name}".`,
            });
            return;
          }
          selectedSize = rawItem.selectedSize;
        }

        let selectedComboOption: string | undefined;
        if (product.isCombo && product.comboDrinkOptions && product.comboDrinkOptions.length > 0) {
          const opt =
            typeof rawItem?.selectedComboOption === 'string'
              ? rawItem.selectedComboOption.trim()
              : '';
          if (!product.comboDrinkOptions.includes(opt)) {
            res.status(400).json({
              error: `Please select one required beverage option for "${product.name}".`,
            });
            return;
          }
          selectedComboOption = opt;
        }

        const unitPrice = calculateProductUnitPrice(product, selectedSize);
        const lineSubtotal = unitPrice * qty;
        totalUnits += qty;
        grandTotal += lineSubtotal;

        snapshots.push({
          productId: product.id,
          productName: getDisplayProductName(product, selectedSize),
          categoryId: product.categoryId,
          subsectionName: getSubsectionName(product.subsectionId),
          quantity: qty,
          unitPrice,
          lineSubtotal,
          selectedSize,
          selectedComboOption,
          comboContents: product.comboContents,
        });
      }

      const now = new Date();
      const serverKolkata = getKolkataTimestampParts(now);
      const orderId = generateOrderId(serverKolkata.orderDate);
      const createdAtIso = now.toISOString();

      const receiptText = formatWhatsAppOrderReceipt({
        orderId,
        customerName,
        customerPhone: phoneCheck.formatted,
        orderDate: serverKolkata.orderDate,
        orderTime: serverKolkata.orderTime,
        visitDate,
        visitTime,
        seatingName: seatingOption!.displayName,
        items: snapshots,
        totalUnits,
        distinctProducts: snapshots.length,
        grandTotal,
      });

      const baseOrder: OrderRecord = {
        orderId,
        idempotencyKey,
        customerName,
        customerPhone: phoneCheck.formatted,
        orderDate: serverKolkata.orderDate,
        orderTime: serverKolkata.orderTime,
        visitDate,
        visitTime,
        seatingId: seatingOption!.seatingId,
        seatingName: seatingOption!.displayName,
        items: snapshots,
        totalUnits,
        distinctProducts: snapshots.length,
        grandTotal,
        orderStatus: 'pending',
        receiptText,
        notifications: [],
        statusHistory: [
          {
            status: 'pending',
            changedAt: createdAtIso,
            changedBy: 'customer_submission',
            note: 'Order submitted via website; awaiting café confirmation.',
          },
        ],
        createdAtIso,
        updatedAtIso: createdAtIso,
      };

      const accessToken = generateConfirmationToken();
      const accessTokenHash = hashAccessToken(accessToken);

      // Persist the order BEFORE dispatching notifications so temporary provider failure never loses an order
      await mutateStore((s) => {
        s.orders.unshift({
          order: baseOrder,
          accessTokenHash,
        });
      });

      // Dispatch 3 independent recipient notifications (real Cloud API or honest click-to-chat fallback)
      const notifications = await dispatchOrderNotifications(baseOrder);

      const finalOrder = await mutateStore((s) => {
        const entry = s.orders.find((e) => e.order.orderId === orderId);
        if (entry) {
          entry.order.notifications = notifications;
          entry.order.updatedAtIso = new Date().toISOString();
          return entry.order;
        }
        return { ...baseOrder, notifications };
      });

      res.status(201).json({
        order: finalOrder,
        accessToken,
      });
    } catch (error) {
      console.error('Order creation failed:', error);
      res.status(500).json({
        error: 'Unable to submit your order right now. Your cart has been preserved.',
      });
    }
  });

  // Token-gated customer order confirmation retrieval (prevents public PII leakage)
  app.get('/api/orders/:orderId', async (req, res) => {
    const orderId = req.params.orderId;
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    if (!token) {
      res.status(401).json({ error: 'Confirmation token is required.' });
      return;
    }
    const store = await readStore();
    const entry = store.orders.find((e) => e.order.orderId === orderId);
    if (!entry) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const providedHash = Buffer.from(hashAccessToken(token), 'hex');
    const storedHash = Buffer.from(entry.accessTokenHash, 'hex');
    if (
      providedHash.length !== storedHash.length ||
      !crypto.timingSafeEqual(providedHash, storedHash)
    ) {
      res.status(403).json({ error: 'Invalid confirmation token.' });
      return;
    }
    res.json({ order: entry.order });
  });

  // WhatsApp Cloud API Webhook verification & delivery callbacks
  app.get('/api/webhooks/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    const verifyToken = process.env['WHATSAPP_WEBHOOK_VERIFY_TOKEN']?.trim();
    if (mode === 'subscribe' && verifyToken && token === verifyToken) {
      res.status(200).send(String(challenge ?? ''));
      return;
    }
    res.sendStatus(403);
  });

  app.post('/api/webhooks/whatsapp', async (req, res) => {
    try {
      const payload = req.body as {
        entry?: Array<{
          changes?: Array<{
            value?: {
              statuses?: Array<{
                id?: string;
                status?: string;
                timestamp?: string;
                errors?: Array<{ title?: string; message?: string }>;
              }>;
            };
          }>;
        }>;
      };
      for (const entry of payload.entry ?? []) {
        for (const change of entry.changes ?? []) {
          for (const st of change.value?.statuses ?? []) {
            if (!st.id) continue;
            if (st.status === 'delivered' || st.status === 'read') {
              await updateOrderNotificationStatusByProviderId(
                st.id,
                'delivered',
                new Date().toISOString(),
              );
            } else if (st.status === 'failed') {
              const errMsg =
                st.errors?.[0]?.message || st.errors?.[0]?.title || 'Delivery failed';
              await updateOrderNotificationStatusByProviderId(
                st.id,
                'failed',
                new Date().toISOString(),
                errMsg,
              );
            }
          }
        }
      }
      res.sendStatus(200);
    } catch (error) {
      console.error('WhatsApp webhook error:', error);
      res.sendStatus(200);
    }
  });

  // =========================================================================
  // PROTECTED ADMIN API ROUTES (Firebase ID Token + Authorized Admin Email)
  // =========================================================================
  app.get('/api/admin/dashboard', requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const store = await readStore();
      const kolkataToday = getKolkataTimestampParts().orderDate;
      const orders = store.orders.map((e) => e.order);
      const metrics = computeAdminMetrics(orders, kolkataToday);
      res.json({
        metrics,
        orders,
        products: getMergedCatalog(store),
        seatingInventory: store.seatingInventory.sort(
          (a, b) => a.displayOrder - b.displayOrder,
        ),
        settings: store.settings,
        whatsappConfig: getWhatsAppConfigStatus(),
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).json({ error: 'Unable to load administrative dashboard.' });
    }
  });

  app.patch('/api/admin/orders/:orderId', requireAdmin, async (req: AuthRequest, res) => {
    const orderId = req.params.orderId;
    const body = req.body as { orderStatus?: unknown; internalNotes?: unknown };
    const nextStatus = typeof body.orderStatus === 'string' ? body.orderStatus : undefined;
    const internalNotes =
      typeof body.internalNotes === 'string' ? body.internalNotes.trim().slice(0, 1000) : undefined;

    if (nextStatus !== undefined && !validateStatusTransition(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }

    const updated = await mutateStore((store) => {
      const entry = store.orders.find((e) => e.order.orderId === orderId);
      if (!entry) return null;
      const nowIso = new Date().toISOString();
      if (nextStatus && nextStatus !== entry.order.orderStatus) {
        entry.order.orderStatus = nextStatus;
        entry.order.statusHistory.push({
          status: nextStatus,
          changedAt: nowIso,
          changedBy: req.adminUser?.email ?? 'admin',
          note: internalNotes,
        });
      }
      if (internalNotes !== undefined) {
        entry.order.internalNotes = internalNotes;
      }
      entry.order.updatedAtIso = nowIso;
      return entry.order;
    });

    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.post(
    '/api/admin/orders/:orderId/retry-whatsapp',
    requireAdmin,
    async (req: AuthRequest, res) => {
      const orderId = req.params.orderId;
      const store = await readStore();
      const entry = store.orders.find((e) => e.order.orderId === orderId);
      if (!entry) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const retried = await dispatchOrderNotifications(
        entry.order,
        entry.order.notifications,
      );
      const updated = await mutateStore((s) => {
        const target = s.orders.find((e) => e.order.orderId === orderId);
        if (!target) return null;
        target.order.notifications = retried;
        target.order.updatedAtIso = new Date().toISOString();
        return target.order;
      });
      res.json({ order: updated });
    },
  );

  app.put('/api/admin/products/:productId', requireAdmin, async (req: AuthRequest, res) => {
    const productId = req.params.productId;
    const body = req.body as {
      name?: unknown;
      price?: unknown;
      available?: unknown;
      imageUrl?: unknown;
    };

    const store = await readStore();
    const existingCatalog = getMergedCatalog(store);
    const current = existingCatalog.find((p) => p.id === productId);
    if (!current) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const updatedName =
      typeof body.name === 'string' && body.name.trim().length > 0
        ? body.name.trim().slice(0, 160)
        : current.name;
    const updatedPrice =
      body.price !== undefined
        ? Math.round(Number(body.price))
        : current.price;
    if (!Number.isFinite(updatedPrice) || updatedPrice < 0 || updatedPrice > 100000) {
      res.status(400).json({ error: 'Invalid product price.' });
      return;
    }
    const updatedAvailable =
      typeof body.available === 'boolean' ? body.available : current.available;
    const updatedImageUrl =
      typeof body.imageUrl === 'string' ? body.imageUrl.trim().slice(0, 500) : current.imageUrl;

    const nowIso = new Date().toISOString();
    await mutateStore((s) => {
      s.catalogOverrides[productId] = {
        productId,
        name: updatedName,
        price: updatedPrice,
        available: updatedAvailable,
        imageUrl: updatedImageUrl,
        updatedAt: nowIso,
      };
    });

    const refreshed = await readStore();
    res.json({
      product: getMergedCatalog(refreshed).find((p) => p.id === productId),
    });
  });

  app.post('/api/admin/products', requireAdmin, async (req: AuthRequest, res) => {
    const body = req.body as {
      name?: unknown;
      categoryId?: unknown;
      subsectionId?: unknown;
      price?: unknown;
      available?: unknown;
    };
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 160) : '';
    const categoryId = typeof body.categoryId === 'string' ? body.categoryId : '';
    const subsectionId = typeof body.subsectionId === 'string' ? body.subsectionId : '';
    const price = Math.round(Number(body.price));
    const available = typeof body.available === 'boolean' ? body.available : true;

    const validSub = MENU_SUBSECTIONS.find(
      (s) => s.id === subsectionId && s.categoryId === categoryId,
    );
    if (!name || !validSub || !Number.isFinite(price) || price < 1 || price > 100000) {
      res.status(400).json({
        error: 'Valid product name, category, subsection, and INR price are required.',
      });
      return;
    }

    const id = `custom_${crypto.randomBytes(4).toString('hex')}`;
    const newItem: MenuItem = {
      id,
      name,
      categoryId: validSub.categoryId,
      subsectionId: validSub.id,
      price,
      available,
      displayOrder: 999,
    };

    await mutateStore((s) => {
      s.customProducts.push(newItem);
    });
    res.status(201).json({ product: newItem });
  });

  app.put('/api/admin/seating/:seatingId', requireAdmin, async (req: AuthRequest, res) => {
    const seatingId = req.params.seatingId;
    const body = req.body as {
      displayName?: unknown;
      active?: unknown;
      availabilityNote?: unknown;
    };

    const updated = await mutateStore((s) => {
      const target = s.seatingInventory.find((opt) => opt.seatingId === seatingId);
      if (!target) return null;
      if (typeof body.displayName === 'string' && body.displayName.trim().length > 0) {
        target.displayName = body.displayName.trim().slice(0, 100);
      }
      if (typeof body.active === 'boolean') {
        target.active = body.active;
      }
      if (typeof body.availabilityNote === 'string') {
        target.availabilityNote = body.availabilityNote.trim().slice(0, 200);
      }
      target.updatedAt = new Date().toISOString();
      return target;
    });

    if (!updated) {
      res.status(404).json({ error: 'Seating option not found.' });
      return;
    }
    res.json({ seating: updated });
  });

  app.put('/api/admin/settings', requireAdmin, async (req: AuthRequest, res) => {
    const body = req.body as {
      openingTime?: unknown;
      closingTime?: unknown;
      contactPhone?: unknown;
      googleReviewsUrl?: unknown;
      googleMapsUrl?: unknown;
    };

    const openingTime =
      typeof body.openingTime === 'string' ? body.openingTime.trim() : '';
    const closingTime =
      typeof body.closingTime === 'string' ? body.closingTime.trim() : '';
    const contactPhone =
      typeof body.contactPhone === 'string' ? body.contactPhone.trim() : '';

    if (
      !/^([01]\d|2[0-3]):([0-5]\d)$/.test(openingTime) ||
      !/^([01]\d|2[0-3]):([0-5]\d)$/.test(closingTime)
    ) {
      res.status(400).json({ error: 'Opening and closing times must use HH:mm format.' });
      return;
    }

    const updated = await mutateStore((s) => {
      s.settings = {
        openingTime,
        closingTime,
        contactPhone: contactPhone || s.settings.contactPhone,
        googleReviewsUrl:
          typeof body.googleReviewsUrl === 'string' && body.googleReviewsUrl.startsWith('https://')
            ? body.googleReviewsUrl.trim().slice(0, 500)
            : s.settings.googleReviewsUrl,
        googleMapsUrl:
          typeof body.googleMapsUrl === 'string' && body.googleMapsUrl.startsWith('https://')
            ? body.googleMapsUrl.trim().slice(0, 500)
            : s.settings.googleMapsUrl,
        updatedAt: new Date().toISOString(),
      };
      return s.settings;
    });

    res.json({ settings: updated });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env['PORT'] || 3000);
  const isProd = process.env['NODE_ENV'] === 'production';

  const imagesDir = path.resolve(process.cwd(), 'src', 'assets', 'images');
  if (fs.existsSync(imagesDir)) {
    app.use(
      '/src/assets/images',
      express.static(imagesDir, {
        maxAge: '7d',
        etag: true,
        lastModified: true,
        setHeaders: (res) => {
          res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
        },
      }),
    );
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const distAssetsDir = path.join(distDir, 'assets');
    if (fs.existsSync(distAssetsDir)) {
      app.use(
        '/assets',
        express.static(distAssetsDir, {
          maxAge: '365d',
          immutable: true,
          etag: true,
        }),
      );
    }
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        etag: true,
      }),
    );
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Lassi n Café Chikmagalur server listening on http://0.0.0.0:${port}`);
  });
}

if (process.env['SKIP_SERVER_LISTEN'] !== 'true') {
  startServer();
}
