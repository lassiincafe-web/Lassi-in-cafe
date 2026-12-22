import type {
  CafeSettings,
  MenuCategory,
  MenuItem,
  MenuSubsection,
  SeatingOption,
} from './types.ts';

export const BUSINESS_INFO = {
  officialName: 'Lassi n Café Chikmagalur',
  brandHeading: 'LASSI & CAFÉ INTERNATIONAL',
  description:
    'A cozy dessert restaurant offering delicious shakes, beverages, café food, snacks, meals, desserts, and premium cakes.',
  rating: 4.4,
  reviewCount: 435,
  priceRange: '₹200–₹1,000',
  contactNumber: '081052 72711',
  contactTel: '+918105272711',
  openingHoursDisplay: '11:00 AM–11:30 PM',
  operatingDays: 'Open all seven days',
  additionalInfo: 'LGBTQ+ Friendly',
  fullAddress:
    'Raj Tower Complex, Indira Gandhi Road, Opposite Anna Purna Electronic, Joythinagar, Chikkamagaluru, Karnataka 577101, India',
  googleMapsSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Raj+Tower+Complex+Indira+Gandhi+Road+Opposite+Anna+Purna+Electronic+Joythinagar+Chikkamagaluru+Karnataka+577101+India',
  googleReviewsFallbackUrl:
    'https://www.google.com/maps/search/?api=1&query=Lassi+n+Cafe+Raj+Tower+Complex+Indira+Gandhi+Road+Chikkamagaluru+577101',
} as const;

export const WHATSAPP_RECIPIENTS = [
  { index: 1 as const, label: 'Recipient 1 (Primary Café Desk)', phone: '+91 8105272711', digits: '918105272711' },
  { index: 2 as const, label: 'Recipient 2 (Management)', phone: '+91 7026867557', digits: '917026867557' },
  { index: 3 as const, label: 'Recipient 3 (Operations)', phone: '+91 8197273733', digits: '918197273733' },
] as const;

export const DEFAULT_CAFE_SETTINGS: CafeSettings = {
  openingTime: '11:00',
  closingTime: '23:30',
  contactPhone: '081052 72711',
  googleReviewsUrl: BUSINESS_INFO.googleReviewsFallbackUrl,
  googleMapsUrl: BUSINESS_INFO.googleMapsSearchUrl,
};

// Exact 11 seating inventory options supplied (explicitly excluding Cabinet 4 and Cabinet 5)
export const DEFAULT_SEATING_INVENTORY: SeatingOption[] = [
  { seatingId: 'cabinet-1', displayName: 'Cabinet 1', active: true, displayOrder: 1 },
  { seatingId: 'cabinet-2', displayName: 'Cabinet 2', active: true, displayOrder: 2 },
  { seatingId: 'cabinet-3', displayName: 'Cabinet 3', active: true, displayOrder: 3 },
  { seatingId: 'birthday-corner', displayName: 'Birthday Corner', active: true, displayOrder: 4 },
  { seatingId: 'birthday-hall', displayName: 'Birthday Hall', active: true, displayOrder: 5 },
  { seatingId: 'family-corner', displayName: 'Family Corner', active: true, displayOrder: 6 },
  { seatingId: 'cabinet-6', displayName: 'Cabinet 6', active: true, displayOrder: 7 },
  { seatingId: 'cabinet-7', displayName: 'Cabinet 7', active: true, displayOrder: 8 },
  { seatingId: 'cabinet-8', displayName: 'Cabinet 8', active: true, displayOrder: 9 },
  { seatingId: 'cabinet-9', displayName: 'Cabinet 9', active: true, displayOrder: 10 },
  { seatingId: 'cabinet-10', displayName: 'Cabinet 10', active: true, displayOrder: 11 },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'drinking-items',
    code: '01',
    name: 'DRINKING ITEMS',
    displayName: 'Drinking Items',
    description:
      'Signature saffron & dry-fruit lassis, cold-pressed juices, Belgian cold coffees, decadent milkshakes, faloodas, and seasonal blends.',
    displayOrder: 1,
    active: true,
    imageUrl: '/src/assets/images/cat_drinking_items_1797855272459.jpg',
  },
  {
    id: 'eating-items',
    code: '02',
    name: 'EATING ITEMS',
    displayName: 'Eating Items',
    description:
      'Crispy burgers, toasted sandwiches, flaky paratha rolls, golden fried chicken, French fries, fresh pizzas, and café noodles.',
    displayOrder: 2,
    active: true,
    imageUrl: '/src/assets/images/cat_eating_items_1797855272605.jpg',
  },
  {
    id: 'meal-combos',
    code: '03',
    name: 'MEAL COMBOS',
    displayName: 'Meal Combos',
    description:
      'Thoughtfully paired multi-item café platters with crispy chicken, warm buns, garlic dip, fries, and signature beverages.',
    displayOrder: 3,
    active: true,
    imageUrl: '/src/assets/images/cat_meal_combos_1797855272859.jpg',
  },
  {
    id: 'desserts-sweets',
    code: '04',
    name: 'DESSERTS & SWEETS',
    displayName: 'Desserts & Sweets',
    description:
      'Chikmagalur’s favourite Gudbud & Death by Chocolate sundaes, hot fudge brownies, pastry cakes, and handcrafted premium cakes.',
    displayOrder: 4,
    active: true,
    imageUrl: '/src/assets/images/cat_desserts_sweets_1797855272565.jpg',
  },
];

export const MENU_SUBSECTIONS: MenuSubsection[] = [
  // SECTION 1 — DRINKING ITEMS
  { id: 'drinking-lassi', categoryId: 'drinking-items', code: 'A', name: 'Lassi', displayOrder: 1 },
  { id: 'drinking-fresh-juices', categoryId: 'drinking-items', code: 'B', name: 'Fresh Juices', displayOrder: 2 },
  { id: 'drinking-cold-coffee', categoryId: 'drinking-items', code: 'C', name: 'Cold Coffee', displayOrder: 3 },
  { id: 'drinking-hot-coffee-tea', categoryId: 'drinking-items', code: 'D', name: 'Hot Coffee & Tea', displayOrder: 4 },
  { id: 'drinking-milkshakes', categoryId: 'drinking-items', code: 'E', name: 'Milkshakes', displayOrder: 5 },
  { id: 'drinking-crushes', categoryId: 'drinking-items', code: 'F', name: 'Crushes', displayOrder: 6 },
  { id: 'drinking-smoothies', categoryId: 'drinking-items', code: 'G', name: 'Smoothies', displayOrder: 7 },
  { id: 'drinking-mojito', categoryId: 'drinking-items', code: 'H', name: 'Mojito', displayOrder: 8 },
  { id: 'drinking-falooda', categoryId: 'drinking-items', code: 'I', name: 'Falooda', displayOrder: 9 },
  { id: 'drinking-protein-drinks', categoryId: 'drinking-items', code: 'J', name: 'Protein Drinks', displayOrder: 10 },
  { id: 'drinking-seasonal-fruit-drinks', categoryId: 'drinking-items', code: 'K', name: 'Seasonal Fruit Drinks', displayOrder: 11 },
  { id: 'drinking-hot-chocolate', categoryId: 'drinking-items', code: 'L', name: 'Hot Chocolate', displayOrder: 12 },
  { id: 'drinking-no-sugar-no-water-no-ice', categoryId: 'drinking-items', code: 'M', name: 'No Sugar, No Water, No Ice', displayOrder: 13 },

  // SECTION 2 — EATING ITEMS
  { id: 'eating-veg-burgers', categoryId: 'eating-items', code: 'A', name: 'Veg Burgers', displayOrder: 1 },
  { id: 'eating-chicken-burgers', categoryId: 'eating-items', code: 'B', name: 'Chicken Burgers', displayOrder: 2 },
  { id: 'eating-veg-sandwiches', categoryId: 'eating-items', code: 'C', name: 'Veg Sandwiches', displayOrder: 3 },
  { id: 'eating-chicken-egg-sandwiches', categoryId: 'eating-items', code: 'D', name: 'Chicken & Egg Sandwiches', displayOrder: 4 },
  { id: 'eating-veg-rolls', categoryId: 'eating-items', code: 'E', name: 'Veg Rolls', displayOrder: 5 },
  { id: 'eating-chicken-egg-rolls', categoryId: 'eating-items', code: 'F', name: 'Chicken & Egg Rolls', displayOrder: 6 },
  { id: 'eating-veg-wraps', categoryId: 'eating-items', code: 'G', name: 'Veg Wraps', displayOrder: 7 },
  { id: 'eating-chicken-wraps', categoryId: 'eating-items', code: 'H', name: 'Chicken Wraps', displayOrder: 8 },
  { id: 'eating-veg-fried-snacks', categoryId: 'eating-items', code: 'I', name: 'Veg Fried Snacks', displayOrder: 9 },
  { id: 'eating-chicken-fried-snacks', categoryId: 'eating-items', code: 'J', name: 'Chicken Fried Snacks', displayOrder: 10 },
  { id: 'eating-fried-chicken', categoryId: 'eating-items', code: 'K', name: 'Fried Chicken', displayOrder: 11 },
  { id: 'eating-chicken-strips', categoryId: 'eating-items', code: 'L', name: 'Chicken Strips', displayOrder: 12 },
  { id: 'eating-chicken-fries-bucket', categoryId: 'eating-items', code: 'M', name: 'Chicken Fries Bucket', displayOrder: 13 },
  { id: 'eating-french-fries', categoryId: 'eating-items', code: 'N', name: 'French Fries', displayOrder: 14 },
  { id: 'eating-veg-momos', categoryId: 'eating-items', code: 'O', name: 'Veg Momos', displayOrder: 15 },
  { id: 'eating-pizza', categoryId: 'eating-items', code: 'P', name: 'Pizza', displayOrder: 16 },
  { id: 'eating-veg-noodles', categoryId: 'eating-items', code: 'Q', name: 'Veg Noodles', displayOrder: 17 },
  { id: 'eating-chicken-egg-noodles', categoryId: 'eating-items', code: 'R', name: 'Chicken & Egg Noodles', displayOrder: 18 },

  // SECTION 3 — MEAL COMBOS
  { id: 'combos-signature', categoryId: 'meal-combos', code: 'A', name: 'Signature Meal Combos', displayOrder: 1 },

  // SECTION 4 — DESSERTS & SWEETS
  { id: 'desserts-ice-cream', categoryId: 'desserts-sweets', code: 'A', name: 'Ice Cream', displayOrder: 1 },
  { id: 'desserts-sundaes', categoryId: 'desserts-sweets', code: 'B', name: 'Sundaes', displayOrder: 2 },
  { id: 'desserts-special-sundaes', categoryId: 'desserts-sweets', code: 'C', name: 'Special Sundaes', displayOrder: 3 },
  { id: 'desserts-pastry-cakes', categoryId: 'desserts-sweets', code: 'D', name: 'Pastry Cakes', displayOrder: 4 },
  { id: 'desserts-premium-cakes', categoryId: 'desserts-sweets', code: 'E', name: 'Premium Cakes', displayOrder: 5 },
];

export const AUTHORITATIVE_MENU_ITEMS: MenuItem[] = [
  // =========================================================================
  // SECTION 1 — DRINKING ITEMS
  // =========================================================================
  // A. Lassi
  { id: 'drk_las_sweet_lassi', name: 'Sweet Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 40, available: true, displayOrder: 1 },
  { id: 'drk_las_banana_lassi', name: 'Banana Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 50, available: true, displayOrder: 2 },
  { id: 'drk_las_mango_lassi', name: 'Mango Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 60, available: true, displayOrder: 3 },
  { id: 'drk_las_fruit_lassi', name: 'Fruit Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 60, available: true, displayOrder: 4 },
  { id: 'drk_las_kiwi_lassi', name: 'Kiwi Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 60, available: true, displayOrder: 5 },
  { id: 'drk_las_badam_lassi', name: 'Badam Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 60, available: true, displayOrder: 6 },
  { id: 'drk_las_strawberry_lassi', name: 'Strawberry Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 70, available: true, displayOrder: 7 },
  { id: 'drk_las_dry_fruit_lassi', name: 'Dry Fruit Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 70, available: true, displayOrder: 8 },
  { id: 'drk_las_saffron_lassi', name: 'Saffron Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 70, available: true, displayOrder: 9 },
  { id: 'drk_las_special_lassi', name: 'Lassi & Café Special Lassi', categoryId: 'drinking-items', subsectionId: 'drinking-lassi', price: 90, available: true, displayOrder: 10 },

  // B. Fresh Juices
  { id: 'drk_jui_fresh_lime', name: 'Fresh Lime', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 20, available: true, displayOrder: 1 },
  { id: 'drk_jui_jaljeera', name: 'Jaljeera', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 30, available: true, displayOrder: 2 },
  { id: 'drk_jui_ginger_lime', name: 'Ginger Lime', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 30, available: true, displayOrder: 3 },
  { id: 'drk_jui_fresh_lime_soda', name: 'Fresh Lime Soda', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 30, available: true, displayOrder: 4 },
  { id: 'drk_jui_apple_juice', name: 'Apple Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 5 },
  { id: 'drk_jui_orange_juice', name: 'Orange Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 6 },
  { id: 'drk_jui_papaya_juice', name: 'Papaya Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 7 },
  { id: 'drk_jui_moroccan_lime', name: 'Moroccan Lime', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 8 },
  { id: 'drk_jui_pineapple_juice', name: 'Pineapple Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 9 },
  { id: 'drk_jui_watermelon_juice', name: 'Watermelon Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 10 },
  { id: 'drk_jui_mexico_lime', name: 'Mexico Lime', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 40, available: true, displayOrder: 11 },
  { id: 'drk_jui_pomegranate_juice', name: 'Pomegranate Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 50, available: true, displayOrder: 12 },
  { id: 'drk_jui_pulpy_grape', name: 'Pulpy Grape', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 50, available: true, displayOrder: 13 },
  { id: 'drk_jui_musambi_juice', name: 'Musambi Juice', categoryId: 'drinking-items', subsectionId: 'drinking-fresh-juices', price: 50, available: true, displayOrder: 14 },

  // C. Cold Coffee
  { id: 'drk_cc_hard_rock', name: 'Hard Rock', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 50, available: true, displayOrder: 1 },
  { id: 'drk_cc_coffee_on_the_rock', name: 'Coffee on the Rock', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 60, available: true, displayOrder: 2 },
  { id: 'drk_cc_strawberry_coffee', name: 'Strawberry Coffee', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 60, available: true, displayOrder: 3 },
  { id: 'drk_cc_butterscotch_coffee', name: 'Butterscotch Coffee', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 60, available: true, displayOrder: 4 },
  { id: 'drk_cc_mud_cappuccino', name: 'Mud Cappuccino', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 80, available: true, displayOrder: 5 },
  { id: 'drk_cc_creamy_cappuccino', name: 'Creamy Cappuccino', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 80, available: true, displayOrder: 6 },
  { id: 'drk_cc_blueberry_coffee', name: 'Blueberry Coffee', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 90, available: true, displayOrder: 7 },
  { id: 'drk_cc_belgium_coffee', name: 'Belgium Coffee', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 90, available: true, displayOrder: 8 },
  { id: 'drk_cc_hazelnut_coffee', name: 'Hazelnut Coffee', categoryId: 'drinking-items', subsectionId: 'drinking-cold-coffee', price: 90, available: true, displayOrder: 9 },

  // D. Hot Coffee & Tea
  { id: 'drk_ht_cafe_latte', name: 'Café Latte', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 1 },
  { id: 'drk_ht_cappuccino', name: 'Cappuccino', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 2 },
  { id: 'drk_ht_hazelnut', name: 'Hazelnut', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 3 },
  { id: 'drk_ht_irish_nut', name: 'Irish Nut', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 4 },
  { id: 'drk_ht_black_tea', name: 'Black Tea', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 5 },
  { id: 'drk_ht_mint_tea', name: 'Mint Tea', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 6 },
  { id: 'drk_ht_regular_coffee', name: 'Regular Coffee', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 7 },
  { id: 'drk_ht_kadak_tea', name: 'Kadak Tea', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 8 },
  { id: 'drk_ht_green_tea', name: 'Green Tea', categoryId: 'drinking-items', subsectionId: 'drinking-hot-coffee-tea', price: 20, available: true, displayOrder: 9 },

  // E. Milkshakes — ₹60
  { id: 'drk_ms_ferrea_rocher', name: 'Ferrea Rocher', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 1 },
  { id: 'drk_ms_fantastic_olea', name: 'Fantastic Olea', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 2 },
  { id: 'drk_ms_cafe_chocolate', name: 'Café Chocolate', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 3 },
  { id: 'drk_ms_kiwi_shake', name: 'Kiwi Shake', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 4 },
  { id: 'drk_ms_body_cooler', name: 'Body Cooler', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 5 },
  { id: 'drk_ms_mango_strawberry', name: 'Mango Strawberry', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 6 },
  { id: 'drk_ms_apple', name: 'Apple', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 7 },
  { id: 'drk_ms_lea_vanilla', name: 'Lea Vanilla', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 8 },
  { id: 'drk_ms_avocado', name: 'Avocado', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 9 },
  { id: 'drk_ms_belgian_chocolate', name: 'Belgian Chocolate', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 10 },
  { id: 'drk_ms_chickoo', name: 'Chickoo', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 11 },
  { id: 'drk_ms_banana_bonkers', name: 'Banana Bonkers', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 12 },
  { id: 'drk_ms_strawberry', name: 'Strawberry', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 13 },
  { id: 'drk_ms_mango_alphonso', name: 'Mango Alphonso', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 14 },
  { id: 'drk_ms_banana_musk', name: 'Banana Musk', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 15 },
  { id: 'drk_ms_papaya', name: 'Papaya', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 60, subGroup: '₹60', available: true, displayOrder: 16 },
  // E. Milkshakes — ₹70
  { id: 'drk_ms_ferraro_strawberry', name: 'Ferraro Strawberry', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 17 },
  { id: 'drk_ms_chocho_hazelnut', name: 'Chocho Hazelnut', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 18 },
  { id: 'drk_ms_belgian_chips', name: 'Belgian Chips', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 19 },
  { id: 'drk_ms_hop_pop_bop', name: 'Hop Pop Bop', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 20 },
  { id: 'drk_ms_kesar_pista', name: 'Kesar Pista', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 21 },
  { id: 'drk_ms_green_pista', name: 'Green Pista', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 22 },
  { id: 'drk_ms_kesar_almond', name: 'Kesar Almond', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 70, subGroup: '₹70', available: true, displayOrder: 23 },
  // E. Milkshakes — ₹80
  { id: 'drk_ms_mississippi_mud', name: 'Mississippi Mud', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 24 },
  { id: 'drk_ms_strawberry_despacito', name: 'Strawberry Despacito', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 25 },
  { id: 'drk_ms_vanilla_erminato', name: 'Vanilla Erminato', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 26 },
  { id: 'drk_ms_dry_fruit_shake', name: 'Dry Fruit Shake', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 27 },
  { id: 'drk_ms_roasted_almonds', name: 'Roasted Almonds', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 28 },
  { id: 'drk_ms_cashew_shake', name: 'Cashew Shake', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 29 },
  { id: 'drk_ms_flake_shake', name: 'Flake Shake', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 80, subGroup: '₹80', available: true, displayOrder: 30 },
  // E. Milkshakes — ₹90
  { id: 'drk_ms_nutella_oreo_shake', name: 'Nutella Oreo Shake', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 90, subGroup: '₹90', available: true, displayOrder: 31 },
  { id: 'drk_ms_berry_blue_berry', name: 'Berry Blue Berry', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 90, subGroup: '₹90', available: true, displayOrder: 32 },
  { id: 'drk_ms_lychee_and_lychee', name: 'Lychee and Lychee', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 90, subGroup: '₹90', available: true, displayOrder: 33 },
  { id: 'drk_ms_lychee_and_mango', name: 'Lychee and Mango', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 90, subGroup: '₹90', available: true, displayOrder: 34 },
  { id: 'drk_ms_lychee_and_green_apple', name: 'Lychee and Green Apple', categoryId: 'drinking-items', subsectionId: 'drinking-milkshakes', price: 90, subGroup: '₹90', available: true, displayOrder: 35 },

  // F. Crushes
  { id: 'drk_crs_blue_line', name: 'Blue Line', categoryId: 'drinking-items', subsectionId: 'drinking-crushes', price: 50, available: true, displayOrder: 1 },
  { id: 'drk_crs_red_line', name: 'Red Line', categoryId: 'drinking-items', subsectionId: 'drinking-crushes', price: 50, available: true, displayOrder: 2 },
  { id: 'drk_crs_green_apple', name: 'Green Apple', categoryId: 'drinking-items', subsectionId: 'drinking-crushes', price: 60, available: true, displayOrder: 3 },
  { id: 'drk_crs_spider_crush', name: 'Spider Crush', categoryId: 'drinking-items', subsectionId: 'drinking-crushes', price: 60, available: true, displayOrder: 4 },
  { id: 'drk_crs_blueberry_crush', name: 'Blueberry Crush', categoryId: 'drinking-items', subsectionId: 'drinking-crushes', price: 60, available: true, displayOrder: 5 },
  { id: 'drk_crs_carrot_ginger_crush', name: 'Carrot Ginger Crush', categoryId: 'drinking-items', subsectionId: 'drinking-crushes', price: 60, available: true, displayOrder: 6 },

  // G. Smoothies
  { id: 'drk_smt_mango_smoothie', name: 'Mango Smoothie', categoryId: 'drinking-items', subsectionId: 'drinking-smoothies', price: 70, available: true, displayOrder: 1 },
  { id: 'drk_smt_strawberry_smoothie', name: 'Strawberry Smoothie', categoryId: 'drinking-items', subsectionId: 'drinking-smoothies', price: 70, available: true, displayOrder: 2 },
  { id: 'drk_smt_banana_smoothie', name: 'Banana Smoothie', categoryId: 'drinking-items', subsectionId: 'drinking-smoothies', price: 70, available: true, displayOrder: 3 },

  // H. Mojito
  { id: 'drk_moj_strawberry_ginger', name: 'Strawberry Ginger', categoryId: 'drinking-items', subsectionId: 'drinking-mojito', price: 50, available: true, displayOrder: 1 },
  { id: 'drk_moj_mojo_passion', name: 'Mojo Passion', categoryId: 'drinking-items', subsectionId: 'drinking-mojito', price: 50, available: true, displayOrder: 2 },
  { id: 'drk_moj_kiwi_blast', name: 'Kiwi Blast', categoryId: 'drinking-items', subsectionId: 'drinking-mojito', price: 50, available: true, displayOrder: 3 },

  // I. Falooda
  { id: 'drk_fal_regular_falooda', name: 'Regular Falooda', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 70, available: true, displayOrder: 1 },
  { id: 'drk_fal_kulfi_falooda', name: 'Kulfi Falooda', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 80, available: true, displayOrder: 2 },
  { id: 'drk_fal_kesar_falooda', name: 'Kesar Falooda', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 80, available: true, displayOrder: 3 },
  { id: 'drk_fal_pista_falooda', name: 'Pista Falooda', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 80, available: true, displayOrder: 4 },
  { id: 'drk_fal_royal_falooda', name: 'Royal Falooda', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 80, available: true, displayOrder: 5 },
  { id: 'drk_fal_bangalore_style', name: 'Bangalore Style', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 90, available: true, displayOrder: 6 },
  { id: 'drk_fal_india_gate', name: 'India Gate', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 90, available: true, displayOrder: 7 },
  { id: 'drk_fal_banjara_hills', name: 'Banjara Hills', categoryId: 'drinking-items', subsectionId: 'drinking-falooda', price: 90, available: true, displayOrder: 8 },

  // J. Protein Drinks
  { id: 'drk_pro_natural_whey', name: 'Natural Whey Protein', categoryId: 'drinking-items', subsectionId: 'drinking-protein-drinks', price: 80, available: true, displayOrder: 1 },
  { id: 'drk_pro_whey_protein', name: 'Whey Protein', categoryId: 'drinking-items', subsectionId: 'drinking-protein-drinks', price: 90, available: true, displayOrder: 2 },
  { id: 'drk_pro_strawberry_protein', name: 'Strawberry Protein', categoryId: 'drinking-items', subsectionId: 'drinking-protein-drinks', price: 90, available: true, displayOrder: 3 },
  { id: 'drk_pro_creamy_almond_protein', name: 'Creamy Almond Protein', categoryId: 'drinking-items', subsectionId: 'drinking-protein-drinks', price: 90, available: true, displayOrder: 4 },

  // K. Seasonal Fruit Drinks
  { id: 'drk_sea_kiwi', name: 'Kiwi', categoryId: 'drinking-items', subsectionId: 'drinking-seasonal-fruit-drinks', price: 80, available: true, displayOrder: 1 },
  { id: 'drk_sea_passion_fruit', name: 'Passion Fruit', categoryId: 'drinking-items', subsectionId: 'drinking-seasonal-fruit-drinks', price: 80, available: true, displayOrder: 2 },
  { id: 'drk_sea_mango', name: 'Mango', categoryId: 'drinking-items', subsectionId: 'drinking-seasonal-fruit-drinks', price: 80, available: true, displayOrder: 3 },
  { id: 'drk_sea_avocado_butter_fruit', name: 'Avocado (Butter Fruit)', categoryId: 'drinking-items', subsectionId: 'drinking-seasonal-fruit-drinks', price: 100, available: true, displayOrder: 4 },
  { id: 'drk_sea_custard_apple', name: 'Custard Apple', categoryId: 'drinking-items', subsectionId: 'drinking-seasonal-fruit-drinks', price: 100, available: true, displayOrder: 5 },

  // L. Hot Chocolate
  { id: 'drk_hc_hot_chocolate', name: 'Hot Chocolate', categoryId: 'drinking-items', subsectionId: 'drinking-hot-chocolate', price: 50, available: true, displayOrder: 1 },
  { id: 'drk_hc_caramel_hot_chocolate', name: 'Caramel Hot Chocolate', categoryId: 'drinking-items', subsectionId: 'drinking-hot-chocolate', price: 50, available: true, displayOrder: 2 },
  { id: 'drk_hc_hazelnut_chocolate', name: 'Hazelnut Chocolate', categoryId: 'drinking-items', subsectionId: 'drinking-hot-chocolate', price: 50, available: true, displayOrder: 3 },
  { id: 'drk_hc_cappuccino', name: 'Cappuccino', categoryId: 'drinking-items', subsectionId: 'drinking-hot-chocolate', price: 50, available: true, displayOrder: 4 },
  { id: 'drk_hc_moka', name: 'Moka', categoryId: 'drinking-items', subsectionId: 'drinking-hot-chocolate', price: 50, available: true, displayOrder: 5 },

  // M. No Sugar, No Water, No Ice
  { id: 'drk_ns_abc', name: 'ABC (Apple / Beetroot / Carrot)', categoryId: 'drinking-items', subsectionId: 'drinking-no-sugar-no-water-no-ice', price: 100, available: true, displayOrder: 1 },
  { id: 'drk_ns_cap', name: 'CAP (Carrot / Apple / Pineapple)', categoryId: 'drinking-items', subsectionId: 'drinking-no-sugar-no-water-no-ice', price: 100, available: true, displayOrder: 2 },

  // =========================================================================
  // SECTION 2 — EATING ITEMS
  // =========================================================================
  // A. Veg Burgers
  { id: 'eat_vb_veg_burger', name: 'Veg Burger', categoryId: 'eating-items', subsectionId: 'eating-veg-burgers', price: 50, available: true, displayOrder: 1 },
  { id: 'eat_vb_veg_cheese_burger', name: 'Veg Cheese Burger', categoryId: 'eating-items', subsectionId: 'eating-veg-burgers', price: 60, available: true, displayOrder: 2 },

  // B. Chicken Burgers
  { id: 'eat_cb_chicken_burger', name: 'Chicken Burger', categoryId: 'eating-items', subsectionId: 'eating-chicken-burgers', price: 90, available: true, displayOrder: 1 },
  { id: 'eat_cb_chicken_cheese_burger', name: 'Chicken Cheese Burger', categoryId: 'eating-items', subsectionId: 'eating-chicken-burgers', price: 100, available: true, displayOrder: 2 },

  // C. Veg Sandwiches
  { id: 'eat_vs_veg_sandwich', name: 'Veg Sandwich', categoryId: 'eating-items', subsectionId: 'eating-veg-sandwiches', price: 40, available: true, displayOrder: 1 },

  // D. Chicken & Egg Sandwiches
  { id: 'eat_cs_chicken_sandwich', name: 'Chicken Sandwich', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-sandwiches', price: 60, available: true, displayOrder: 1 },
  { id: 'eat_cs_spicy_chicken_sandwich', name: 'Spicy Chicken Sandwich', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-sandwiches', price: 70, available: true, displayOrder: 2 },
  { id: 'eat_cs_egg_sandwich', name: 'Egg Sandwich', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-sandwiches', price: 50, available: true, displayOrder: 3 },

  // E. Veg Rolls
  { id: 'eat_vr_paratha_roll', name: 'Paratha Roll', categoryId: 'eating-items', subsectionId: 'eating-veg-rolls', price: 60, available: true, displayOrder: 1 },
  { id: 'eat_vr_tortil_roll', name: 'Tortil Roll', categoryId: 'eating-items', subsectionId: 'eating-veg-rolls', price: 60, available: true, displayOrder: 2 },
  { id: 'eat_vr_paneer_veg_special_roll', name: 'Paneer Veg Special Roll (1 Plate)', categoryId: 'eating-items', subsectionId: 'eating-veg-rolls', price: 89, available: true, displayOrder: 3 },

  // F. Chicken & Egg Rolls
  { id: 'eat_cr_chicken_parota_roll', name: 'Chicken Parota Roll', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-rolls', price: 60, available: true, displayOrder: 1 },
  { id: 'eat_cr_tortilla_chicken_roll', name: 'Tortilla Chicken Roll', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-rolls', price: 60, available: true, displayOrder: 2 },
  { id: 'eat_cr_egg_roll', name: 'Egg Roll', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-rolls', price: 60, available: true, displayOrder: 3 },

  // G. Veg Wraps
  { id: 'eat_vw_veg_wrap', name: 'Veg Wrap', categoryId: 'eating-items', subsectionId: 'eating-veg-wraps', price: 100, available: true, displayOrder: 1 },

  // H. Chicken Wraps
  { id: 'eat_cw_chicken_wrap', name: 'Chicken Wrap', categoryId: 'eating-items', subsectionId: 'eating-chicken-wraps', price: 100, available: true, displayOrder: 1 },

  // I. Veg Fried Snacks
  { id: 'eat_vfs_veg_nuggets', name: 'Veg Nuggets', categoryId: 'eating-items', subsectionId: 'eating-veg-fried-snacks', price: 89, available: true, displayOrder: 1 },
  { id: 'eat_vfs_cheese_nuggets', name: 'Cheese Nuggets', categoryId: 'eating-items', subsectionId: 'eating-veg-fried-snacks', price: 99, available: true, displayOrder: 2 },
  { id: 'eat_vfs_veg_garlic_chilli_pop', name: 'Veg Garlic Chilli Pop', categoryId: 'eating-items', subsectionId: 'eating-veg-fried-snacks', price: 79, available: true, displayOrder: 3 },
  { id: 'eat_vfs_pizza_packet', name: 'Pizza Packet', categoryId: 'eating-items', subsectionId: 'eating-veg-fried-snacks', price: 90, available: true, displayOrder: 4 },

  // J. Chicken Fried Snacks
  { id: 'eat_cfs_chicken_nuggets', name: 'Chicken Nuggets', categoryId: 'eating-items', subsectionId: 'eating-chicken-fried-snacks', price: 100, available: true, displayOrder: 1 },
  { id: 'eat_cfs_chicken_pop', name: 'Chicken Pop', categoryId: 'eating-items', subsectionId: 'eating-chicken-fried-snacks', price: 100, available: true, displayOrder: 2 },
  { id: 'eat_cfs_chicken_momos', name: 'Chicken Momos', categoryId: 'eating-items', subsectionId: 'eating-chicken-fried-snacks', price: 120, available: true, displayOrder: 3 },

  // K. Fried Chicken
  { id: 'eat_fc_3_pieces', name: '3 Pieces', categoryId: 'eating-items', subsectionId: 'eating-fried-chicken', price: 190, available: true, displayOrder: 1 },
  { id: 'eat_fc_6_pieces', name: '6 Pieces', categoryId: 'eating-items', subsectionId: 'eating-fried-chicken', price: 370, available: true, displayOrder: 2 },
  { id: 'eat_fc_9_pieces', name: '9 Pieces', categoryId: 'eating-items', subsectionId: 'eating-fried-chicken', price: 550, available: true, displayOrder: 3 },
  { id: 'eat_fc_12_pieces', name: '12 Pieces', categoryId: 'eating-items', subsectionId: 'eating-fried-chicken', price: 720, available: true, displayOrder: 4 },

  // L. Chicken Strips
  { id: 'eat_str_5_pieces', name: '5 Pieces', categoryId: 'eating-items', subsectionId: 'eating-chicken-strips', price: 229, available: true, displayOrder: 1 },
  { id: 'eat_str_10_pieces', name: '10 Pieces', categoryId: 'eating-items', subsectionId: 'eating-chicken-strips', price: 399, available: true, displayOrder: 2 },

  // M. Chicken Fries Bucket
  { id: 'eat_cfb_2pc_med_fries', name: '2 Pieces Chicken + Medium Fries', categoryId: 'eating-items', subsectionId: 'eating-chicken-fries-bucket', price: 189, available: true, displayOrder: 1 },
  { id: 'eat_cfb_4pc_lrg_fries', name: '4 Pieces Chicken + Large Fries', categoryId: 'eating-items', subsectionId: 'eating-chicken-fries-bucket', price: 349, available: true, displayOrder: 2 },

  // N. French Fries
  { id: 'eat_ff_medium', name: 'French Fries Medium', categoryId: 'eating-items', subsectionId: 'eating-french-fries', price: 50, available: true, displayOrder: 1 },
  { id: 'eat_ff_large', name: 'French Fries Large', categoryId: 'eating-items', subsectionId: 'eating-french-fries', price: 100, available: true, displayOrder: 2 },
  { id: 'eat_ff_masala', name: 'Masala French Fries', categoryId: 'eating-items', subsectionId: 'eating-french-fries', price: 110, available: true, displayOrder: 3 },

  // O. Veg Momos
  { id: 'eat_vm_veg_momos', name: 'Veg Momos', categoryId: 'eating-items', subsectionId: 'eating-veg-momos', price: 80, available: true, displayOrder: 1 },

  // P. Pizza (Medium price stored; Large = Medium + ₹100)
  { id: 'eat_piz_chicken', name: 'Chicken Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 180, subGroup: 'Chicken Pizza', isPizza: true, available: true, displayOrder: 1 },
  { id: 'eat_piz_schezwan_chicken', name: 'Schezwan Chicken Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 180, subGroup: 'Chicken Pizza', isPizza: true, available: true, displayOrder: 2 },
  { id: 'eat_piz_lassi_cafe_special', name: 'Lassi & Café Special Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 200, subGroup: 'Chicken Pizza', isPizza: true, available: true, displayOrder: 3 },
  { id: 'eat_piz_veg_corn', name: 'Veg Corn Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 160, subGroup: 'Veg Pizza', isPizza: true, available: true, displayOrder: 4 },
  { id: 'eat_piz_veg_schezwan_corn', name: 'Veg Schezwan Corn Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 160, subGroup: 'Veg Pizza', isPizza: true, available: true, displayOrder: 5 },
  { id: 'eat_piz_veg_paneer', name: 'Veg Paneer Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 160, subGroup: 'Veg Pizza', isPizza: true, available: true, displayOrder: 6 },
  { id: 'eat_piz_schezwan_paneer', name: 'Schezwan Paneer Pizza (Medium)', categoryId: 'eating-items', subsectionId: 'eating-pizza', price: 160, subGroup: 'Veg Pizza', isPizza: true, available: true, displayOrder: 7 },

  // Q. Veg Noodles
  { id: 'eat_vn_veg_noodles', name: 'Veg Noodles', categoryId: 'eating-items', subsectionId: 'eating-veg-noodles', price: 100, available: true, displayOrder: 1 },
  { id: 'eat_vn_veg_cheese_noodles', name: 'Veg Cheese Noodles', categoryId: 'eating-items', subsectionId: 'eating-veg-noodles', price: 120, available: true, displayOrder: 2 },

  // R. Chicken & Egg Noodles
  { id: 'eat_cn_chicken_noodles', name: 'Chicken Noodles', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-noodles', price: 140, available: true, displayOrder: 1 },
  { id: 'eat_cn_egg_noodles', name: 'Egg Noodles', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-noodles', price: 100, available: true, displayOrder: 2 },
  { id: 'eat_cn_cheese_noodles', name: 'Cheese Noodles', categoryId: 'eating-items', subsectionId: 'eating-chicken-egg-noodles', price: 120, available: true, displayOrder: 3 },

  // =========================================================================
  // SECTION 3 — MEAL COMBOS
  // =========================================================================
  {
    id: 'cmb_mini_meal',
    name: 'Mini Meal',
    categoryId: 'meal-combos',
    subsectionId: 'combos-signature',
    price: 99,
    isCombo: true,
    comboContents: ['1 pc Chicken', '1 pc Garlic Paste', '1 pc Bun', '300 ml Lime Crush'],
    available: true,
    displayOrder: 1,
  },
  {
    id: 'cmb_light_meal',
    name: 'Light Meal',
    categoryId: 'meal-combos',
    subsectionId: 'combos-signature',
    price: 169,
    isCombo: true,
    comboContents: ['3 pc Strips', '1 pc Garlic Paste', '1 pc Bun'],
    comboDrinkOptions: ['300 ml Lime Crush', '300 ml Belgian Chocolate Milkshake'],
    available: true,
    displayOrder: 2,
  },
  {
    id: 'cmb_delight_meal',
    name: 'Delight Meal',
    categoryId: 'meal-combos',
    subsectionId: 'combos-signature',
    price: 189,
    isCombo: true,
    comboContents: ['1 pc Chicken Cheese Burger', '1 pc Chicken', '1 pc French Fries'],
    comboDrinkOptions: ['300 ml Blue Lime Crush', 'Belgian Chocolate Milkshake'],
    available: true,
    displayOrder: 3,
  },
  {
    id: 'cmb_snack_meal',
    name: 'Snack Meal',
    categoryId: 'meal-combos',
    subsectionId: 'combos-signature',
    price: 259,
    isCombo: true,
    comboContents: ['3 pc Chicken', '1 pc Garlic Paste', '3 pc Bun', 'SpideX Crush 500 ml'],
    available: true,
    displayOrder: 4,
  },
  {
    id: 'cmb_dinner_meal',
    name: 'Dinner Meal',
    categoryId: 'meal-combos',
    subsectionId: 'combos-signature',
    price: 489,
    isCombo: true,
    comboContents: [
      '6 pc Chicken',
      '2 pc Garlic Paste',
      '4 pc Bun',
      '1 pc French Fries (Medium)',
      '1 pc Coleslaw',
    ],
    comboDrinkOptions: ['500 ml Banana Bonkers Milkshake', 'Green Apple Crush'],
    available: true,
    displayOrder: 5,
  },
  {
    id: 'cmb_jumbo_meal',
    name: 'Jumbo Meal',
    categoryId: 'meal-combos',
    subsectionId: 'combos-signature',
    price: 799,
    isCombo: true,
    comboContents: [
      '9 pc Chicken',
      '4 pc Garlic Paste',
      '5 pc Bun',
      '1 pc French Fries (Medium)',
      '1 pc Coleslaw',
    ],
    comboDrinkOptions: ['1 Ltr Ferraro Rocher Milkshake', 'Blue Lime Crush'],
    available: true,
    displayOrder: 6,
  },

  // =========================================================================
  // SECTION 4 — DESSERTS & SWEETS
  // =========================================================================
  // A. Ice Cream
  { id: 'des_ic_fruit_salad', name: 'Fruit Salad', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 60, available: true, displayOrder: 1 },
  { id: 'des_ic_brownies_with_ice_cream', name: 'Brownies with Ice Cream', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 60, available: true, displayOrder: 2 },
  { id: 'des_ic_chocolate_fudge', name: 'Chocolate Fudge', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 60, available: true, displayOrder: 3 },
  { id: 'des_ic_strawberry_mist', name: 'Strawberry Mist', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 60, available: true, displayOrder: 4 },
  { id: 'des_ic_oreo_banana', name: 'Oreo Banana', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 80, available: true, displayOrder: 5 },
  { id: 'des_ic_gudbud', name: 'Gudbud', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 80, available: true, displayOrder: 6 },
  { id: 'des_ic_us_chocolate', name: 'US Chocolate', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 7 },
  { id: 'des_ic_death_by_chocolate', name: 'Death by Chocolate', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 8 },
  { id: 'des_ic_california_chocolate', name: 'California Chocolate', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 9 },
  { id: 'des_ic_cafe_mocha_sundae', name: 'Café Mocha Sundae', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 10 },
  { id: 'des_ic_d_fruit_sundae', name: 'D Fruit Sundae', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 11 },
  { id: 'des_ic_lychee_with_sundae', name: 'Lychee with Sundae', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 12 },
  { id: 'des_ic_fruit_jackpot', name: 'Fruit Jackpot', categoryId: 'desserts-sweets', subsectionId: 'desserts-ice-cream', price: 90, available: true, displayOrder: 13 },

  // B. Sundaes
  { id: 'des_sun_caramel_crunch', name: 'Caramel Crunch', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 1 },
  { id: 'des_sun_nutty_butterscotch', name: 'Nutty Butterscotch', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 2 },
  { id: 'des_sun_choco_zil', name: 'Choco Zil', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 3 },
  { id: 'des_sun_honey_drop_sundae', name: 'Honey Drop Sundae', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 4 },
  { id: 'des_sun_arabian_farewell', name: 'Arabian Farewell', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 5 },
  { id: 'des_sun_royal_casement', name: 'Royal Casement', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 6 },
  { id: 'des_sun_nutella_brownie', name: 'Nutella Brownie', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 7 },
  { id: 'des_sun_nutella_fudge', name: 'Nutella Fudge', categoryId: 'desserts-sweets', subsectionId: 'desserts-sundaes', price: 90, available: true, displayOrder: 8 },

  // C. Special Sundaes
  { id: 'des_ss_special_gudbud', name: 'Special Gudbud', categoryId: 'desserts-sweets', subsectionId: 'desserts-special-sundaes', price: 120, available: true, displayOrder: 1 },
  { id: 'des_ss_sundae_special', name: 'Sundae Special', categoryId: 'desserts-sweets', subsectionId: 'desserts-special-sundaes', price: 120, available: true, displayOrder: 2 },
  { id: 'des_ss_fruit_salad', name: 'Fruit Salad', categoryId: 'desserts-sweets', subsectionId: 'desserts-special-sundaes', price: 120, available: true, displayOrder: 3 },
  { id: 'des_ss_dry_fruit_special', name: 'Dry Fruit Special', categoryId: 'desserts-sweets', subsectionId: 'desserts-special-sundaes', price: 140, available: true, displayOrder: 4 },

  // D. Pastry Cakes
  { id: 'des_pc_pineapple', name: 'Pineapple', categoryId: 'desserts-sweets', subsectionId: 'desserts-pastry-cakes', price: 600, available: true, displayOrder: 1 },
  { id: 'des_pc_strawberry', name: 'Strawberry', categoryId: 'desserts-sweets', subsectionId: 'desserts-pastry-cakes', price: 620, available: true, displayOrder: 2 },
  { id: 'des_pc_black_current', name: 'Black Current', categoryId: 'desserts-sweets', subsectionId: 'desserts-pastry-cakes', price: 620, available: true, displayOrder: 3 },
  { id: 'des_pc_green_apple', name: 'Green Apple', categoryId: 'desserts-sweets', subsectionId: 'desserts-pastry-cakes', price: 620, available: true, displayOrder: 4 },
  { id: 'des_pc_mango', name: 'Mango', categoryId: 'desserts-sweets', subsectionId: 'desserts-pastry-cakes', price: 620, available: true, displayOrder: 5 },
  { id: 'des_pc_orange', name: 'Orange', categoryId: 'desserts-sweets', subsectionId: 'desserts-pastry-cakes', price: 620, available: true, displayOrder: 6 },

  // E. Premium Cakes
  { id: 'des_prc_black_forest', name: 'Black Forest', categoryId: 'desserts-sweets', subsectionId: 'desserts-premium-cakes', price: 650, available: true, displayOrder: 1 },
  { id: 'des_prc_white_forest', name: 'White Forest', categoryId: 'desserts-sweets', subsectionId: 'desserts-premium-cakes', price: 670, available: true, displayOrder: 2 },
  { id: 'des_prc_choco_vanilla', name: 'Choco Vanilla', categoryId: 'desserts-sweets', subsectionId: 'desserts-premium-cakes', price: 670, available: true, displayOrder: 3 },
  { id: 'des_prc_chocolate_truffle', name: 'Chocolate Truffle', categoryId: 'desserts-sweets', subsectionId: 'desserts-premium-cakes', price: 699, available: true, displayOrder: 4 },
  { id: 'des_prc_lassi_cafe_special', name: 'Lassi & Café Special', categoryId: 'desserts-sweets', subsectionId: 'desserts-premium-cakes', price: 749, available: true, displayOrder: 5 },
];

export const FEATURED_PRODUCT_IDS: string[] = [
  'drk_las_special_lassi',
  'drk_las_saffron_lassi',
  'drk_cc_belgium_coffee',
  'drk_fal_royal_falooda',
  'eat_cb_chicken_cheese_burger',
  'eat_piz_lassi_cafe_special',
  'cmb_delight_meal',
  'des_ic_death_by_chocolate',
  'des_ss_special_gudbud',
  'des_prc_chocolate_truffle',
];
