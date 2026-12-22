import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {
  AUTHORITATIVE_MENU_ITEMS,
  DEFAULT_SEATING_INVENTORY,
  MENU_CATEGORIES,
  MENU_SUBSECTIONS,
  WHATSAPP_RECIPIENTS,
} from '../src/shared/menuData.ts';
import {
  buildCartLineKey,
  calculateCartTotals,
  calculateProductUnitPrice,
  formatWhatsAppOrderReceipt,
  getKolkataTimestampParts,
  isTimeWithinBusinessHours,
  normalizeIndianMobile,
} from '../src/shared/orderUtils.ts';
import { PRODUCT_IMAGE_MANIFEST } from '../src/data/imageManifest.ts';

test('Authoritative Menu Database: 4 categories, 37 subsections, 202 unique items', () => {
  assert.deepEqual(
    MENU_CATEGORIES.map((c) => c.id),
    ['drinking-items', 'eating-items', 'meal-combos', 'desserts-sweets'],
  );
  assert.equal(MENU_SUBSECTIONS.length, 37);
  assert.equal(AUTHORITATIVE_MENU_ITEMS.length, 202);

  const ids = new Set(AUTHORITATIVE_MENU_ITEMS.map((i) => i.id));
  assert.equal(ids.size, AUTHORITATIVE_MENU_ITEMS.length, 'Every product ID must be unique');

  for (const cat of MENU_CATEGORIES) {
    assert.ok(
      cat.imageUrl && cat.imageUrl.startsWith('/src/assets/images/'),
      `Missing studio category image for ${cat.id}`,
    );
    const absCatPath = path.resolve(process.cwd(), cat.imageUrl.slice(1));
    assert.ok(fs.existsSync(absCatPath), `Category photo missing on disk: ${absCatPath}`);
  }

  const photosBySubsection = new Map<string, Set<string>>();

  for (const item of AUTHORITATIVE_MENU_ITEMS) {
    const visual = PRODUCT_IMAGE_MANIFEST[item.id];
    assert.ok(visual, `Missing manifest entry for ${item.id}`);
    assert.ok(
      visual.studioPhoto.startsWith('/src/assets/images/items/'),
      `Expected standalone item photo for ${item.id}, got ${visual.studioPhoto}`,
    );
    const absItemPath = path.resolve(process.cwd(), visual.studioPhoto.slice(1));
    assert.ok(fs.existsSync(absItemPath), `Item photo missing on disk: ${absItemPath}`);
    assert.ok(visual.garnishLabel.trim().length > 0, `Missing garnishLabel for ${item.id}`);

    const seenInSubsection = photosBySubsection.get(item.subsectionId) ?? new Set<string>();
    assert.ok(
      !seenInSubsection.has(visual.studioPhoto),
      `Duplicate photo ${visual.studioPhoto} inside subsection ${item.subsectionId} (item ${item.id})`,
    );
    seenInSubsection.add(visual.studioPhoto);
    photosBySubsection.set(item.subsectionId, seenInSubsection);

    assert.ok(Number.isInteger(item.price) && item.price > 0, `Invalid INR price for ${item.id}`);
  }
});

test('Milkshake price tiers and Pizza Large (+₹100) pricing', () => {
  const milkshakes = AUTHORITATIVE_MENU_ITEMS.filter(
    (i) => i.subsectionId === 'drinking-milkshakes',
  );
  assert.equal(milkshakes.length, 35);
  assert.equal(milkshakes.filter((m) => m.price === 60).length, 16);
  assert.equal(milkshakes.filter((m) => m.price === 70).length, 7);
  assert.equal(milkshakes.filter((m) => m.price === 80).length, 7);
  assert.equal(milkshakes.filter((m) => m.price === 90).length, 5);

  const pizzas = AUTHORITATIVE_MENU_ITEMS.filter((i) => i.subsectionId === 'eating-pizza');
  assert.equal(pizzas.length, 7);
  for (const p of pizzas) {
    assert.equal(calculateProductUnitPrice(p, 'Medium'), p.price);
    assert.equal(calculateProductUnitPrice(p, 'Large'), p.price + 100);
  }
});

test('Seating inventory preserves exact 11 entries and excludes Cabinet 4 & 5', () => {
  assert.equal(DEFAULT_SEATING_INVENTORY.length, 11);
  const names = DEFAULT_SEATING_INVENTORY.map((s) => s.displayName);
  assert.ok(!names.includes('Cabinet 4'));
  assert.ok(!names.includes('Cabinet 5'));
  assert.ok(names.includes('Birthday Corner'));
  assert.ok(names.includes('Birthday Hall'));
  assert.ok(names.includes('Family Corner'));
});

test('Deterministic cart totals and variant line keys', () => {
  const keyMed = buildCartLineKey('eat_piz_chicken', 'Medium');
  const keyLrg = buildCartLineKey('eat_piz_chicken', 'Large');
  assert.notEqual(keyMed, keyLrg);

  const totals = calculateCartTotals([
    {
      lineKey: 'a',
      productId: 'a',
      name: 'Item A',
      categoryId: 'drinking-items',
      subsectionId: 'drinking-lassi',
      unitPrice: 50,
      quantity: 2,
    },
    {
      lineKey: 'b',
      productId: 'b',
      name: 'Item B',
      categoryId: 'drinking-items',
      subsectionId: 'drinking-lassi',
      unitPrice: 80,
      quantity: 1,
    },
    {
      lineKey: 'c',
      productId: 'c',
      name: 'Item C',
      categoryId: 'eating-items',
      subsectionId: 'eating-veg-wraps',
      unitPrice: 100,
      quantity: 3,
    },
  ]);

  assert.equal(totals.totalUnits, 6);
  assert.equal(totals.distinctProducts, 3);
  assert.equal(totals.subtotal, 480);
  assert.equal(totals.grandTotal, 480);
});

test('Indian mobile validation, business hours check, and Part 12 WhatsApp receipt format', () => {
  assert.equal(normalizeIndianMobile('9876543210').valid, true);
  assert.equal(normalizeIndianMobile('+91 8105272711').formatted, '+91 8105272711');
  assert.equal(normalizeIndianMobile('12345').valid, false);

  assert.equal(
    isTimeWithinBusinessHours('11:00', { openingTime: '11:00', closingTime: '23:30' }),
    true,
  );
  assert.equal(
    isTimeWithinBusinessHours('09:30', { openingTime: '11:00', closingTime: '23:30' }),
    false,
  );

  const receipt = formatWhatsAppOrderReceipt({
    orderId: 'LNC-20261221-TEST',
    customerName: 'Aarav Rao',
    customerPhone: '+91 9876543210',
    orderDate: '21-12-2026',
    orderTime: '04:30 PM',
    visitDate: '2026-12-21',
    visitTime: '18:30',
    seatingName: 'Family Corner',
    items: [
      {
        productId: 'eat_piz_chicken',
        productName: 'Chicken Pizza (Large)',
        categoryId: 'eating-items',
        subsectionName: 'Pizza',
        quantity: 1,
        unitPrice: 280,
        lineSubtotal: 280,
        selectedSize: 'Large',
      },
    ],
    totalUnits: 1,
    distinctProducts: 1,
    grandTotal: 280,
  });

  assert.ok(receipt.includes('LASSI N CAFÉ CHIKMAGALUR'));
  assert.ok(receipt.includes('Order ID: LNC-20261221-TEST'));
  assert.ok(receipt.includes('GRAND TOTAL: ₹280'));
  assert.ok(receipt.includes('Size: Large'));
  assert.equal(WHATSAPP_RECIPIENTS.length, 3);
});

test('Server API: rejects invalid orders, prevents unauthenticated admin access, and creates valid orders with 3 recipients', async () => {
  process.env['SKIP_SERVER_LISTEN'] = 'true';
  const { createApp } = await import('../server.ts');
  const app = createApp();

  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    // 1. Admin route blocks unauthenticated requests
    const adminRes = await fetch(`${baseUrl}/api/admin/dashboard`);
    assert.equal(adminRes.status, 401);

    // 2. Reject invalid seating (Cabinet 4)
    const nowKolkata = getKolkataTimestampParts();
    const badSeatingRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test Guest',
        customerPhone: '9876543210',
        visitDate: nowKolkata.isoDateLocal,
        visitTime: '14:00',
        seatingId: 'cabinet-4',
        items: [{ productId: 'drk_las_sweet_lassi', quantity: 1 }],
      }),
    });
    assert.equal(badSeatingRes.status, 400);

    // 3. Reject missing required combo beverage selection
    const badComboRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test Guest',
        customerPhone: '9876543210',
        visitDate: nowKolkata.isoDateLocal,
        visitTime: '14:00',
        seatingId: 'cabinet-1',
        items: [{ productId: 'cmb_light_meal', quantity: 1 }],
      }),
    });
    assert.equal(badComboRes.status, 400);

    // 4. Create valid order with Pizza Large + Combo Choice and verify server recalculates price
    const validRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test Guest',
        customerPhone: '9876543210',
        visitDate: nowKolkata.isoDateLocal,
        visitTime: '15:30',
        seatingId: 'family-corner',
        idempotencyKey: `test_${Date.now()}`,
        items: [
          {
            productId: 'eat_piz_chicken',
            quantity: 1,
            selectedSize: 'Large',
            unitPrice: 1, // manipulated client price must be ignored by server
          },
          {
            productId: 'cmb_light_meal',
            quantity: 2,
            selectedComboOption: '300 ml Belgian Chocolate Milkshake',
          },
        ],
      }),
    });
    assert.equal(validRes.status, 201);
    const created = (await validRes.json()) as {
      order: {
        orderId: string;
        grandTotal: number;
        totalUnits: number;
        distinctProducts: number;
        notifications: Array<{ recipientPhone: string; clickToChatUrl?: string }>;
      };
      accessToken: string;
    };

    // Server must compute 280 (Large Chicken Pizza) + 2 * 169 (Light Meal) = 618
    assert.equal(created.order.grandTotal, 618);
    assert.equal(created.order.totalUnits, 3);
    assert.equal(created.order.distinctProducts, 2);
    assert.equal(created.order.notifications.length, 3);
    assert.deepEqual(
      created.order.notifications.map((n) => n.recipientPhone),
      ['+91 8105272711', '+91 7026867557', '+91 8197273733'],
    );

    // 5. Token-protected order lookup
    const unauthLookup = await fetch(`${baseUrl}/api/orders/${created.order.orderId}`);
    assert.equal(unauthLookup.status, 401);

    const authLookup = await fetch(
      `${baseUrl}/api/orders/${created.order.orderId}?token=${encodeURIComponent(
        created.accessToken,
      )}`,
    );
    assert.equal(authLookup.status, 200);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
