import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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

test('Direct WhatsApp order builder: uses Cabinet, auto IST Date & Time, real cart items only, encodes wa.me/918105272711 URL, and resets cleanly to 0', async () => {
  const {
    buildDirectWhatsAppOrderUrl,
    CABINET_ORDER_OPTIONS,
    DIRECT_WHATSAPP_ORDER_NUMBER,
    formatKolkataOrderDateTime,
  } = await import('../src/shared/orderUtils.ts');

  assert.equal(CABINET_ORDER_OPTIONS.length, 10);
  assert.ok(CABINET_ORDER_OPTIONS.includes('Cabinet 4 - Birthday Hall'));
  assert.ok(CABINET_ORDER_OPTIONS.includes('Cabinet 5 - Family Hall'));

  const istStamp = formatKolkataOrderDateTime(new Date('2026-12-22T16:45:00Z'));
  assert.equal(istStamp, '22 Dec 2026, 10:15 PM');

  const liveCart = [
    {
      lineKey: 'eat_piz_chicken::size:Large',
      productId: 'eat_piz_chicken',
      name: 'Chicken Pizza (Large)',
      categoryId: 'eating-items' as const,
      subsectionId: 'eating-pizza',
      unitPrice: 280,
      quantity: 2,
      selectedSize: 'Large' as const,
    },
    {
      lineKey: 'cmb_light_meal::combo:300 ml Belgian Chocolate Milkshake',
      productId: 'cmb_light_meal',
      name: 'Light Meal',
      categoryId: 'meal-combos' as const,
      subsectionId: 'meal-combos',
      unitPrice: 169,
      quantity: 1,
      selectedComboOption: '300 ml Belgian Chocolate Milkshake',
    },
  ];

  const { message, url, total } = buildDirectWhatsAppOrderUrl({
    customerName: 'Kavya Shetty',
    customerPhone: '9845012345',
    cabinet: 'Cabinet 4 - Birthday Hall',
    dateTimeIst: istStamp,
    paymentMethod: 'UPI (GPay / PhonePe / Paytm)',
    items: liveCart,
  });

  // Total = 2 * 280 + 1 * 169 = 729
  assert.equal(total, 729);
  assert.ok(message.startsWith('*NEW ORDER - Lassi In Cafe*\nCustomer Details:\n'));
  assert.ok(message.includes('Name: Kavya Shetty'));
  assert.ok(message.includes('Phone: 9845012345'));
  assert.ok(message.includes('Cabinet: Cabinet 4 - Birthday Hall'));
  assert.ok(message.includes('Date & Time: 22 Dec 2026, 10:15 PM'));
  assert.ok(message.includes('Order Items:\n2 x Chicken Pizza (Large) - Rs 560'));
  assert.ok(
    message.includes(
      '1 x Light Meal (300 ml Belgian Chocolate Milkshake) - Rs 169',
    ),
  );
  assert.ok(message.includes('Total Dishes: 2'));
  assert.ok(message.includes('Total Items: 3'));
  assert.ok(message.includes('Grand Bill: Rs 729'));
  assert.ok(message.includes('Payment: UPI (GPay / PhonePe / Paytm)'));
  assert.ok(
    message.includes(
      'Thank you for visiting Lassi In Cafe! We loved serving you. We hope to see you again soon - your next visit will be even more special!',
    ),
  );
  assert.ok(!message.includes('Mango Lassi'));
  assert.ok(!message.includes('260'));

  assert.equal(DIRECT_WHATSAPP_ORDER_NUMBER, '918105272711');
  assert.ok(url.startsWith('https://wa.me/918105272711?text='));
  assert.equal(decodeURIComponent(url.split('?text=')[1] ?? ''), message);

  // After clearing cart, calculated total must reset to 0
  const clearedTotals = calculateCartTotals([]);
  assert.equal(clearedTotals.grandTotal, 0);
  assert.equal(clearedTotals.totalUnits, 0);
  assert.equal(clearedTotals.distinctProducts, 0);
});

