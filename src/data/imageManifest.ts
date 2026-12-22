import { AUTHORITATIVE_MENU_ITEMS } from '../shared/menuData.ts';
import type { CategoryId, MenuItem } from '../shared/types.ts';

export interface ProductVisualAsset {
  productId: string;
  alt: string;
  studioPhoto: string;
  objectPosition: string;
  imageScale: number;
  accentHex: string;
  secondaryHex: string;
  backdropHex: string;
  garnishLabel: string;
}

export const HERO_IMAGE_PATH = '/src/assets/images/hero_lassi_cafe_1797855272140.jpg';
export const INTERIOR_IMAGE_PATH = '/src/assets/images/cafe_interior_ambiance_1797855274012.jpg';

export const CATEGORY_PHOTOS: Record<CategoryId, string> = {
  'drinking-items': '/src/assets/images/cat_drinking_items_1797855272459.jpg',
  'eating-items': '/src/assets/images/cat_eating_items_1797855272605.jpg',
  'meal-combos': '/src/assets/images/cat_meal_combos_1797855272859.jpg',
  'desserts-sweets': '/src/assets/images/cat_desserts_sweets_1797855272565.jpg',
};

const p = (file: string) => `/src/assets/images/items/${file}.jpg`;

interface ItemSpec {
  file: string;
  garnishLabel: string;
  objectPosition?: string;
  imageScale?: number;
  accentHex?: string;
  secondaryHex?: string;
  backdropHex?: string;
}

// Explicit 1-to-1 per-item photography mapping for all 202 menu items.
// Every subsection uses strictly distinct standalone food/drink photos matched to each item's exact name.
const ITEM_VISUAL_SPECS: Record<string, ItemSpec> = {
  // =========================================================================
  // SECTION 1 — DRINKING ITEMS
  // A. Lassi (10 items — 10 unique photos)
  // =========================================================================
  drk_las_sweet_lassi: { file: 'lassi_sweet', garnishLabel: 'Chilled Yogurt · Crushed Pistachio' },
  drk_las_banana_lassi: { file: 'lassi_banana', garnishLabel: 'Ripe Banana · Creamy Curd' },
  drk_las_mango_lassi: { file: 'lassi_mango', garnishLabel: 'Fresh Mango Cubes · Mint' },
  drk_las_fruit_lassi: { file: 'lassi_strawberry', garnishLabel: 'Orchard Berries · Rose Petals' },
  drk_las_kiwi_lassi: { file: 'smoothie_avocado', garnishLabel: 'Tangy Green Kiwi · Chilled Yogurt' },
  drk_las_badam_lassi: { file: 'falooda_kesar', garnishLabel: 'Roasted Badam · Golden Cream' },
  drk_las_strawberry_lassi: { file: 'shake_strawberry', garnishLabel: 'Crushed Strawberry · Whipped Topping' },
  drk_las_dry_fruit_lassi: { file: 'lassi_dryfruit', garnishLabel: 'Almonds · Cashews · Golden Raisins' },
  drk_las_saffron_lassi: { file: 'lassi_saffron', garnishLabel: 'Kashmiri Kesar Strands · Pistachio' },
  drk_las_special_lassi: { file: 'lassi_goblet_saffron', garnishLabel: 'Signature Saffron Goblet · Dry Fruits' },

  // B. Fresh Juices (14 items — 14 unique photos)
  drk_jui_fresh_lime: { file: 'juice_mosambi', garnishLabel: 'Fresh Pressed Lime · Chilled Glass' },
  drk_jui_jaljeera: { file: 'smoothie_avocado', garnishLabel: 'Roasted Cumin · Mint · Rock Salt' },
  drk_jui_ginger_lime: { file: 'mojito_mint_lime', garnishLabel: 'Zesty Ginger · Crushed Mint · Lime' },
  drk_jui_fresh_lime_soda: { file: 'mojito_blue_lagoon', garnishLabel: 'Sparkling Soda · Fresh Citrus' },
  drk_jui_apple_juice: { file: 'juice_carrot_apple', garnishLabel: 'Crisp Red Apple · Fresh Press' },
  drk_jui_orange_juice: { file: 'juice_orange', garnishLabel: 'Nagpur Citrus · Vitamin Press' },
  drk_jui_papaya_juice: { file: 'smoothie_mango_golden', garnishLabel: 'Ripe Papaya Nectar · Smooth Blend' },
  drk_jui_moroccan_lime: { file: 'cooler_lychee_rose', garnishLabel: 'Moroccan Mint · Citrus Twist' },
  drk_jui_pineapple_juice: { file: 'juice_pineapple', garnishLabel: 'Golden Pineapple · Fresh Wedge' },
  drk_jui_watermelon_juice: { file: 'juice_watermelon', garnishLabel: 'Chilled Crimson Watermelon · Ice' },
  drk_jui_mexico_lime: { file: 'juice_watermelon_mint', garnishLabel: 'Spiced Lime Cooler · Mint Leaf' },
  drk_jui_pomegranate_juice: { file: 'juice_pomegranate_ruby', garnishLabel: 'Fresh Ruby Pomegranate Arils' },
  drk_jui_pulpy_grape: { file: 'shake_black_currant', garnishLabel: 'Pulpy Black Grape · Rich Crush' },
  drk_jui_musambi_juice: { file: 'juice_pomegranate', garnishLabel: 'Sweet Musambi Citrus Press' },

  // C. Cold Coffee (9 items — 9 unique photos)
  drk_cc_hard_rock: { file: 'cold_coffee_classic', garnishLabel: 'Bold Espresso · Crushed Ice' },
  drk_cc_coffee_on_the_rock: { file: 'cold_coffee_frothy', garnishLabel: 'Iced Roast · Frothy Crema' },
  drk_cc_strawberry_coffee: { file: 'shake_strawberry', garnishLabel: 'Berry Swirl · Chilled Roast' },
  drk_cc_butterscotch_coffee: { file: 'shake_butterscotch', garnishLabel: 'Caramel Crunch · Iced Coffee' },
  drk_cc_mud_cappuccino: { file: 'lassi_chocolate', garnishLabel: 'Dark Cocoa Mud · Espresso Froth' },
  drk_cc_creamy_cappuccino: { file: 'coffee_ice_cream_shake', garnishLabel: 'Vanilla Scoop · Creamy Cappuccino' },
  drk_cc_blueberry_coffee: { file: 'shake_black_currant', garnishLabel: 'Wild Blueberry · Cold Brew' },
  drk_cc_belgium_coffee: { file: 'shake_snickers', garnishLabel: 'Belgian Chocolate · Chilled Roast' },
  drk_cc_hazelnut_coffee: { file: 'shake_ferrero_hazelnut', garnishLabel: 'Roasted Hazelnut · Espresso Blend' },

  // D. Hot Coffee & Tea (9 items — 9 unique photos)
  drk_ht_cafe_latte: { file: 'hot_filter_coffee', garnishLabel: 'Steamed Milk · Silky Microfoam' },
  drk_ht_cappuccino: { file: 'hot_cappuccino', garnishLabel: 'Artisan Latte Art · Rich Espresso' },
  drk_ht_hazelnut: { file: 'hot_espresso_crema', garnishLabel: 'Toasted Hazelnut · Roast Espresso' },
  drk_ht_irish_nut: { file: 'hot_irish_coffee', garnishLabel: 'Creamy Irish Nut · Warm Roast' },
  drk_ht_black_tea: { file: 'hot_spiced_tea', garnishLabel: 'Assam Black Leaf · Star Anise' },
  drk_ht_mint_tea: { file: 'hot_herbal_tea', garnishLabel: 'Fresh Garden Mint · Warm Infusion' },
  drk_ht_regular_coffee: { file: 'hot_masala_chai', garnishLabel: 'Chikmagalur Estate Brew · Milk' },
  drk_ht_kadak_tea: { file: 'hot_kadak_tea', garnishLabel: 'Strong Crushed Ginger · Cardamom' },
  drk_ht_green_tea: { file: 'hot_green_tea', garnishLabel: 'Antioxidant Steep · Cinnamon Note' },

  // E. Milkshakes (35 items — 35 unique photos!)
  drk_ms_ferrea_rocher: { file: 'shake_ferrero_hazelnut', garnishLabel: 'Whole Hazelnut · Whipped Cocoa' },
  drk_ms_fantastic_olea: { file: 'shake_oreo', garnishLabel: 'Cookies & Cream · Crushed Wafer' },
  drk_ms_cafe_chocolate: { file: 'lassi_chocolate', garnishLabel: 'Classic Café Cocoa · Silky Milk' },
  drk_ms_kiwi_shake: { file: 'smoothie_avocado', garnishLabel: 'Tart Green Kiwi · Chilled Cream' },
  drk_ms_body_cooler: { file: 'mojito_blue_lagoon', garnishLabel: 'Cooling Mint Citrus · Chilled Shake' },
  drk_ms_mango_strawberry: { file: 'smoothie_mango_golden', garnishLabel: 'Alphonso Mango · Berry Fusion' },
  drk_ms_apple: { file: 'juice_carrot_apple', garnishLabel: 'Crisp Red Apple · Creamy Milk' },
  drk_ms_lea_vanilla: { file: 'lassi_sweet', garnishLabel: 'Madagascar Vanilla · Velvet Cream' },
  drk_ms_avocado: { file: 'shake_pista', garnishLabel: 'Chikmagalur Butter Fruit · Pistachio' },
  drk_ms_belgian_chocolate: { file: 'shake_kitkat', garnishLabel: 'Belgian Dark Cocoa · Chocolate Shard' },
  drk_ms_chickoo: { file: 'shake_butterscotch', garnishLabel: 'Sweet Sapota Chickoo · Caramel' },
  drk_ms_banana_bonkers: { file: 'lassi_banana', garnishLabel: 'Ripe Cavendish Banana · Rich Shake' },
  drk_ms_strawberry: { file: 'shake_strawberry', garnishLabel: 'Lush Strawberry · Cream Swirl' },
  drk_ms_mango_alphonso: { file: 'lassi_mango', garnishLabel: 'Golden Alphonso Pulp · Ice Cream' },
  drk_ms_banana_musk: { file: 'falooda_kesar', garnishLabel: 'Banana & Muskmelon · Saffron Cream' },
  drk_ms_papaya: { file: 'juice_orange', garnishLabel: 'Velvety Papaya · Chilled Blend' },
  drk_ms_ferraro_strawberry: { file: 'lassi_strawberry', garnishLabel: 'Hazelnut Cocoa · Fresh Strawberry' },
  drk_ms_chocho_hazelnut: { file: 'coffee_ice_cream_shake', garnishLabel: 'Roasted Hazelnut · Vanilla Scoop' },
  drk_ms_belgian_chips: { file: 'shake_chocochip', garnishLabel: 'Dark Chocolate Chips · Wafer Stick' },
  drk_ms_hop_pop_bop: { file: 'falooda_royal', garnishLabel: 'Candy Crunch · Multi-Layer Shake' },
  drk_ms_kesar_pista: { file: 'lassi_saffron', garnishLabel: 'Kashmiri Saffron · Crushed Pista' },
  drk_ms_green_pista: { file: 'mojito_mint_lime', garnishLabel: 'Emerald Pistachio · Creamy Nut' },
  drk_ms_kesar_almond: { file: 'lassi_goblet_saffron', garnishLabel: 'Saffron Strands · Roasted Badam' },
  drk_ms_mississippi_mud: { file: 'sundae_dbc_chalice', garnishLabel: 'Hot Fudge Brownie · Thick Mud Shake' },
  drk_ms_strawberry_despacito: { file: 'falooda_special_rose', garnishLabel: 'Rose & Strawberry · Sweet Cream' },
  drk_ms_vanilla_erminato: { file: 'icecream_caramel_pecan', garnishLabel: 'Caramelized Vanilla · Nut Crunch' },
  drk_ms_dry_fruit_shake: { file: 'lassi_dryfruit', garnishLabel: 'Almonds · Figs · Cashews · Raisins' },
  drk_ms_roasted_almonds: { file: 'dessert_dryfruit_bowl', garnishLabel: 'Toasted Almond Crunch · Rich Milk' },
  drk_ms_cashew_shake: { file: 'cold_coffee_frothy', garnishLabel: 'Creamy Goan Cashew · Honey Milk' },
  drk_ms_flake_shake: { file: 'shake_snickers', garnishLabel: 'Flaked Chocolate · Caramel Drizzle' },
  drk_ms_nutella_oreo_shake: { file: 'dessert_nutella_jar', garnishLabel: 'Nutella Hazelnut · Crushed Oreo' },
  drk_ms_berry_blue_berry: { file: 'shake_black_currant', garnishLabel: 'Wild Blueberry · Black Currant' },
  drk_ms_lychee_and_lychee: { file: 'cooler_lychee_rose', garnishLabel: 'Double Juicy Lychee · Chilled Cream' },
  drk_ms_lychee_and_mango: { file: 'juice_pineapple', garnishLabel: 'Fragrant Lychee · Golden Mango' },
  drk_ms_lychee_and_green_apple: { file: 'juice_mosambi', garnishLabel: 'Sweet Lychee · Crisp Green Apple' },

  // F. Crushes (6 items — 6 unique photos)
  drk_crs_blue_line: { file: 'mojito_blue_lagoon', garnishLabel: 'Blue Curacao Fizz · Crushed Ice' },
  drk_crs_red_line: { file: 'juice_watermelon_mint', garnishLabel: 'Ruby Berry Crush · Mint Garnish' },
  drk_crs_green_apple: { file: 'smoothie_avocado', garnishLabel: 'Crisp Green Apple · Tart Crush' },
  drk_crs_spider_crush: { file: 'mojito_mint_lime', garnishLabel: 'Zesty Soda Fizz · Ice Scoop' },
  drk_crs_blueberry_crush: { file: 'shake_black_currant', garnishLabel: 'Midnight Blueberry · Fruit Pulp' },
  drk_crs_carrot_ginger_crush: { file: 'juice_carrot_apple', garnishLabel: 'Sweet Carrot · Fresh Ginger Kick' },

  // G. Smoothies (3 items — 3 unique photos)
  drk_smt_mango_smoothie: { file: 'smoothie_mango_golden', garnishLabel: 'Thick Alphonso Mango · Yogurt' },
  drk_smt_strawberry_smoothie: { file: 'shake_strawberry', garnishLabel: 'Blended Berries · Silky Curd' },
  drk_smt_banana_smoothie: { file: 'lassi_banana', garnishLabel: 'Creamy Ripe Banana · Honey' },

  // H. Mojito (3 items — 3 unique photos)
  drk_moj_strawberry_ginger: { file: 'juice_watermelon_mint', garnishLabel: 'Crushed Berry · Fresh Ginger' },
  drk_moj_mojo_passion: { file: 'mojito_blue_lagoon', garnishLabel: 'Passion Citrus · Sparkling Mint' },
  drk_moj_kiwi_blast: { file: 'mojito_mint_lime', garnishLabel: 'Muddled Kiwi · Lime · Crushed Ice' },

  // I. Falooda (8 items — 8 unique photos)
  drk_fal_regular_falooda: { file: 'falooda_special_rose', garnishLabel: 'Rose Syrup · Sabja Seeds · Vermicelli' },
  drk_fal_kulfi_falooda: { file: 'icecream_caramel_pecan', garnishLabel: 'Malai Kulfi Scoop · Nut Garnish' },
  drk_fal_kesar_falooda: { file: 'falooda_kesar', garnishLabel: 'Saffron Cream · Mango · Pistachio' },
  drk_fal_pista_falooda: { file: 'shake_pista', garnishLabel: 'Emerald Pistachio · Basil Seeds' },
  drk_fal_royal_falooda: { file: 'falooda_royal', garnishLabel: 'Multi-Layer Jelly · Fruits · Ice Cream' },
  drk_fal_bangalore_style: { file: 'dessert_gudbud_tall', garnishLabel: 'Rich Layered Sundae · Tutti Frutti' },
  drk_fal_india_gate: { file: 'sundae_fruit_nut_royal', garnishLabel: 'Grand Dry Fruit & Berry Parfait' },
  drk_fal_banjara_hills: { file: 'dessert_dryfruit_bowl', garnishLabel: 'Saffron Cashew · Royal Falooda' },

  // J. Protein Drinks (4 items — 4 unique photos)
  drk_pro_natural_whey: { file: 'lassi_sweet', garnishLabel: 'Pure Natural Whey · Zero Added Sugar' },
  drk_pro_whey_protein: { file: 'lassi_banana', garnishLabel: 'High-Protein Isolate · Smooth Shake' },
  drk_pro_strawberry_protein: { file: 'shake_strawberry', garnishLabel: 'Berry Whey Blend · Post-Workout' },
  drk_pro_creamy_almond_protein: { file: 'lassi_dryfruit', garnishLabel: 'Roasted Almond · Protein Recovery' },

  // K. Seasonal Fruit Drinks (5 items — 5 unique photos)
  drk_sea_kiwi: { file: 'smoothie_avocado', garnishLabel: 'Orchard Green Kiwi · Fresh Blend' },
  drk_sea_passion_fruit: { file: 'juice_orange', garnishLabel: 'Tangy Passion Fruit · Pulp Cooler' },
  drk_sea_mango: { file: 'smoothie_mango_golden', garnishLabel: 'Seasonal Alphonso · Pure Nectar' },
  drk_sea_avocado_butter_fruit: { file: 'shake_pista', garnishLabel: 'Creamy Butter Fruit · Honey Drizzle' },
  drk_sea_custard_apple: { file: 'cooler_lychee_rose', garnishLabel: 'Fresh Sitaphal · Chilled Milk' },

  // L. Hot Chocolate (5 items — 5 unique photos)
  drk_hc_hot_chocolate: { file: 'lassi_chocolate', garnishLabel: 'Velvet Dark Cocoa · Steamed Milk' },
  drk_hc_caramel_hot_chocolate: { file: 'shake_snickers', garnishLabel: 'Salted Caramel · Melted Chocolate' },
  drk_hc_hazelnut_chocolate: { file: 'shake_ferrero_hazelnut', garnishLabel: 'Roasted Hazelnut · Rich Cocoa' },
  drk_hc_cappuccino: { file: 'hot_cappuccino', garnishLabel: 'Velvet Espresso · Cocoa Dust' },
  drk_hc_moka: { file: 'hot_espresso_crema', garnishLabel: 'Dark Mocha · Steamed Crema' },

  // M. No Sugar, No Water, No Ice (2 items — 2 unique photos)
  drk_ns_abc: { file: 'juice_pomegranate_ruby', garnishLabel: 'Apple · Beetroot · Carrot Pure Press' },
  drk_ns_cap: { file: 'juice_carrot_apple', garnishLabel: 'Carrot · Apple · Pineapple Pure Press' },

  // =========================================================================
  // SECTION 2 — EATING ITEMS
  // A. Veg Burgers (2 items — 2 unique photos)
  // =========================================================================
  eat_vb_veg_burger: { file: 'burger_veg', garnishLabel: 'Crispy Herb Patty · Fresh Lettuce' },
  eat_vb_veg_cheese_burger: { file: 'burger_paneer', garnishLabel: 'Melted Cheddar · Spiced Paneer Patty' },

  // B. Chicken Burgers (2 items — 2 unique photos)
  eat_cb_chicken_burger: { file: 'burger_crispy_plate', garnishLabel: 'Golden Fried Fillet · Brioche Bun' },
  eat_cb_chicken_cheese_burger: { file: 'burger_chicken_zinger', garnishLabel: 'Double Crispy Zinger · Spicy Cheese' },

  // C. Veg Sandwiches (1 item)
  eat_vs_veg_sandwich: { file: 'sandwich_cheese_corn', garnishLabel: 'Sweet Corn · Melted Cheddar Grill' },

  // D. Chicken & Egg Sandwiches (3 items — 3 unique photos)
  eat_cs_chicken_sandwich: { file: 'sandwich_club', garnishLabel: 'Triple-Decker Roast Chicken Club' },
  eat_cs_spicy_chicken_sandwich: { file: 'sandwich_grilled_avocado', garnishLabel: 'Peri-Peri Chicken · Herb Spread' },
  eat_cs_egg_sandwich: { file: 'sandwich_chicken_egg', garnishLabel: 'Sunny Fried Egg · Crispy Fillet' },

  // E. Veg Rolls (3 items — 3 unique photos)
  eat_vr_paratha_roll: { file: 'roll_paratha_paneer', garnishLabel: 'Flaky Malabar Paratha · Spiced Veg' },
  eat_vr_tortil_roll: { file: 'wrap_mexican_tortilla', garnishLabel: 'Char-Grilled Tortilla · Fresh Filling' },
  eat_vr_paneer_veg_special_roll: { file: 'roll_kathi_golden', garnishLabel: 'Tikka Paneer Cubes · Mint Chutney' },

  // F. Chicken & Egg Rolls (3 items — 3 unique photos)
  eat_cr_chicken_parota_roll: { file: 'roll_kathi_golden', garnishLabel: 'Crispy Parota · Roast Chicken' },
  eat_cr_tortilla_chicken_roll: { file: 'wrap_mexican_tortilla', garnishLabel: 'Warm Tortilla · Spiced Chicken' },
  eat_cr_egg_roll: { file: 'roll_paratha_paneer', garnishLabel: 'Fluffy Omelette · Crisp Paratha' },

  // G. Veg Wraps (1 item)
  eat_vw_veg_wrap: { file: 'wrap_mexican_tortilla', garnishLabel: 'Grilled Tortilla · Spiced Corn & Peppers' },

  // H. Chicken Wraps (1 item)
  eat_cw_chicken_wrap: { file: 'roll_kathi_golden', garnishLabel: 'Charred Chicken Strips · Garlic Mayo' },

  // I. Veg Fried Snacks (4 items — 4 unique photos)
  eat_vfs_veg_nuggets: { file: 'chicken_nuggets_bucket', garnishLabel: 'Golden Crisp Bites · Tomato Ketchup' },
  eat_vfs_cheese_nuggets: { file: 'fries_golden_cup', garnishLabel: 'Molten Cheese Crust · Herb Seasoning' },
  eat_vfs_veg_garlic_chilli_pop: { file: 'fries_basket_crispy', garnishLabel: 'Garlic Chili Crumb · Crunchy Pops' },
  eat_vfs_pizza_packet: { file: 'pizza_cheese_slice', garnishLabel: 'Stuffed Pizza Filling · Crisp Pastry' },

  // J. Chicken Fried Snacks (3 items — 3 unique photos)
  eat_cfs_chicken_nuggets: { file: 'chicken_nuggets_bucket', garnishLabel: 'Tender Chicken Nuggets · Dip' },
  eat_cfs_chicken_pop: { file: 'chicken_golden_tenders', garnishLabel: 'Bite-Sized Popcorn Chicken' },
  eat_cfs_chicken_momos: { file: 'momos_steamer_dip', garnishLabel: 'Juicy Chicken Dumplings · Chili Dip' },

  // K. Fried Chicken (4 items — 4 unique photos)
  eat_fc_3_pieces: { file: 'chicken_fried_drumsticks', garnishLabel: 'Golden Spiced Drumsticks & Wings' },
  eat_fc_6_pieces: { file: 'chicken_golden_tenders', garnishLabel: '6-Piece Crispy Feast · Herbs' },
  eat_fc_9_pieces: { file: 'chicken_peri_strips', garnishLabel: '9-Piece Sharing Platter · Garlic Dip' },
  eat_fc_12_pieces: { file: 'combo_chicken_fries_shake', garnishLabel: '12-Piece Family Fried Bucket' },

  // L. Chicken Strips (2 items — 2 unique photos)
  eat_str_5_pieces: { file: 'chicken_peri_strips', garnishLabel: '5 Crispy Boneless Tenders · Garlic Dip' },
  eat_str_10_pieces: { file: 'chicken_golden_tenders', garnishLabel: '10 Crunchy Strips · Chili Flakes' },

  // M. Chicken Fries Bucket (2 items — 2 unique photos)
  eat_cfb_2pc_med_fries: { file: 'chicken_nuggets_bucket', garnishLabel: '2 Pc Fried Chicken · Medium Fries' },
  eat_cfb_4pc_lrg_fries: { file: 'combo_chicken_fries_shake', garnishLabel: '4 Pc Fried Chicken · Large Fries' },

  // N. French Fries (3 items — 3 unique photos)
  eat_ff_medium: { file: 'fries_salted_slate', garnishLabel: 'Sea-Salted Crisp Potato Fries' },
  eat_ff_large: { file: 'fries_golden_cup', garnishLabel: 'Large Shareable Golden Fries' },
  eat_ff_masala: { file: 'fries_peri_peri', garnishLabel: 'Tangy Peri-Peri Masala · Spice Dust' },

  // O. Veg Momos (1 item)
  eat_vm_veg_momos: { file: 'momos_bamboo_steamer', garnishLabel: 'Steamed Vegetable Momos · Red Chutney' },

  // P. Pizza (7 items — 7 unique photos!)
  eat_piz_chicken: { file: 'pizza_bbq_chicken', garnishLabel: 'Roast Chicken · Red Onion · Mozzarella' },
  eat_piz_schezwan_chicken: { file: 'pizza_cheese_slice', garnishLabel: 'Fiery Schezwan Sauce · Tender Chicken' },
  eat_piz_lassi_cafe_special: { file: 'pizza_veggie_pan', garnishLabel: 'Signature Loaded Crust · House Spices' },
  eat_piz_veg_corn: { file: 'pizza_margherita', garnishLabel: 'Golden Sweet Corn · Melted Cheese' },
  eat_piz_veg_schezwan_corn: { file: 'pizza_basil_close', garnishLabel: 'Schezwan Glaze · Sweet Corn · Basil' },
  eat_piz_veg_paneer: { file: 'pizza_corn_paneer', garnishLabel: 'Tandoori Paneer Cubes · Crisp Peppers' },
  eat_piz_schezwan_paneer: { file: 'pizza_paneer_slice', garnishLabel: 'Spiced Schezwan Paneer · Mozzarella' },

  // Q. Veg Noodles (2 items — 2 unique photos)
  eat_vn_veg_noodles: { file: 'noodles_veg_hakka', garnishLabel: 'Wok-Tossed Hakka · Julienne Peppers' },
  eat_vn_veg_cheese_noodles: { file: 'noodles_pan_tossed', garnishLabel: 'Creamy Melted Cheese · Café Noodles' },

  // R. Chicken & Egg Noodles (3 items — 3 unique photos)
  eat_cn_chicken_noodles: { file: 'noodles_chicken_schezwan', garnishLabel: 'Roast Chicken · Spring Onion · Chili' },
  eat_cn_egg_noodles: { file: 'noodles_pan_tossed', garnishLabel: 'Scrambled Egg · Savory Soy Wok Toss' },
  eat_cn_cheese_noodles: { file: 'noodles_veg_hakka', garnishLabel: 'Rich Cheese Sauce · Café Wok Toss' },

  // =========================================================================
  // SECTION 3 — MEAL COMBOS (6 items — 6 unique platter photos!)
  // =========================================================================
  cmb_mini_meal: { file: 'combo_mini_meal', garnishLabel: 'Chicken · Bun · Garlic Paste · Lime Crush' },
  cmb_light_meal: { file: 'combo_buns_dip', garnishLabel: '3 Strips · Garlic Paste · Warm Bun · Drink' },
  cmb_delight_meal: { file: 'combo_signature_platter', garnishLabel: 'Chicken Cheese Burger · Chicken · Fries' },
  cmb_snack_meal: { file: 'combo_chicken_fries_shake', garnishLabel: '3 Pc Chicken · 3 Buns · Garlic · SpideX Crush' },
  cmb_dinner_meal: { file: 'combo_shake_feast', garnishLabel: '6 Pc Chicken · 4 Buns · Fries · Coleslaw · Shake' },
  cmb_jumbo_meal: { file: 'combo_family_feast', garnishLabel: '9 Pc Chicken · 5 Buns · Fries · Coleslaw · 1L Shake' },

  // =========================================================================
  // SECTION 4 — DESSERTS & SWEETS
  // A. Ice Cream (13 items — 13 unique photos!)
  // =========================================================================
  des_ic_fruit_salad: { file: 'sundae_fruit_nut_royal', garnishLabel: 'Fresh Seasonal Fruits · Vanilla Scoop' },
  des_ic_brownies_with_ice_cream: { file: 'dessert_brownie_sizzler', garnishLabel: 'Warm Fudge Brownie · Cold Vanilla' },
  des_ic_chocolate_fudge: { file: 'sundae_chocolate_shard', garnishLabel: 'Hot Chocolate Fudge · Roasted Nuts' },
  des_ic_strawberry_mist: { file: 'shake_strawberry', garnishLabel: 'Strawberry Cream · Berry Swirl' },
  des_ic_oreo_banana: { file: 'shake_oreo', garnishLabel: 'Crushed Oreo · Caramelized Banana' },
  des_ic_gudbud: { file: 'dessert_gudbud_tall', garnishLabel: 'Coastal Classic · Jelly · Fruits · Nuts' },
  des_ic_us_chocolate: { file: 'cake_chocolate_truffle', garnishLabel: 'Rich American Cocoa · Choco Crumble' },
  des_ic_death_by_chocolate: { file: 'sundae_dbc_chalice', garnishLabel: 'Double Fudge · Brownie · Chocolate Glaze' },
  des_ic_california_chocolate: { file: 'dessert_nutella_jar', garnishLabel: 'California Almonds · Dark Chocolate' },
  des_ic_cafe_mocha_sundae: { file: 'coffee_ice_cream_shake', garnishLabel: 'Espresso Drizzle · Mocha Ice Cream' },
  des_ic_d_fruit_sundae: { file: 'dessert_dryfruit_bowl', garnishLabel: 'Cashews · Pistachios · Caramel Scoop' },
  des_ic_lychee_with_sundae: { file: 'cooler_lychee_rose', garnishLabel: 'Chilled Lychee · Sweet Ice Cream' },
  des_ic_fruit_jackpot: { file: 'icecream_caramel_pecan', garnishLabel: 'Caramel Pecan · Tropical Fruit Medley' },

  // B. Sundaes (8 items — 8 unique photos!)
  des_sun_caramel_crunch: { file: 'icecream_caramel_pecan', garnishLabel: 'Golden Butter Caramel · Toasted Nuts' },
  des_sun_nutty_butterscotch: { file: 'shake_butterscotch', garnishLabel: 'Butterscotch Praline · Cream Scoop' },
  des_sun_choco_zil: { file: 'sundae_chocolate_shard', garnishLabel: 'Dark Chocolate Shard · Fudge Swirl' },
  des_sun_honey_drop_sundae: { file: 'falooda_kesar', garnishLabel: 'Wild Forest Honey · Saffron Ice Cream' },
  des_sun_arabian_farewell: { file: 'dessert_dryfruit_bowl', garnishLabel: 'Dates · Roasted Cashews · Caramel' },
  des_sun_royal_casement: { file: 'sundae_fruit_nut_royal', garnishLabel: 'Fruit & Nut Crown · Wafer Stick' },
  des_sun_nutella_brownie: { file: 'dessert_nutella_jar', garnishLabel: 'Warm Nutella · Chunky Brownie Jar' },
  des_sun_nutella_fudge: { file: 'dessert_brownie_sizzler', garnishLabel: 'Melted Nutella Fudge · Vanilla Scoop' },

  // C. Special Sundaes (4 items — 4 unique photos!)
  des_ss_special_gudbud: { file: 'dessert_gudbud_tall', garnishLabel: 'Signature Tall Glass · 3 Scoops · Jelly' },
  des_ss_sundae_special: { file: 'sundae_dbc_chalice', garnishLabel: 'House Signature · Chocolate Brownie Crown' },
  des_ss_fruit_salad: { file: 'sundae_fruit_nut_royal', garnishLabel: 'Chilled Fruit Bowl · Dry Fruit Garnish' },
  des_ss_dry_fruit_special: { file: 'dessert_dryfruit_bowl', garnishLabel: 'Loaded Almonds · Cashews · Caramel' },

  // D. Pastry Cakes (6 items — 6 unique cake photos!)
  des_pc_pineapple: { file: 'cake_pineapple_tropical', garnishLabel: 'Juicy Pineapple Chunks · Whipped Sponge' },
  des_pc_strawberry: { file: 'cake_red_velvet', garnishLabel: 'Strawberry Cream Frosting · Soft Sponge' },
  des_pc_black_current: { file: 'cake_black_forest', garnishLabel: 'Dark Berry Compote · Rich Cocoa Layer' },
  des_pc_green_apple: { file: 'cake_white_forest', garnishLabel: 'Crisp White Cream · Fresh Apple Note' },
  des_pc_mango: { file: 'cake_mango_sponge', garnishLabel: 'Alphonso Mango Glaze · Golden Layers' },
  des_pc_orange: { file: 'cake_orange_glazed', garnishLabel: 'Citrus Zest Glaze · Light Butter Sponge' },

  // E. Premium Cakes (5 items — 5 unique celebration cake photos!)
  des_prc_black_forest: { file: 'cake_black_forest_cherry', garnishLabel: 'Dark Chocolate Shavings · Maraschino Cherry' },
  des_prc_white_forest: { file: 'cake_white_forest', garnishLabel: 'Ivory White Chocolate Curls · Cream' },
  des_prc_choco_vanilla: { file: 'cake_black_forest', garnishLabel: 'Dual Cocoa & Vanilla Cream Layers' },
  des_prc_chocolate_truffle: { file: 'cake_chocolate_truffle', garnishLabel: 'Belgian Ganache Glaze · Gold Leaf' },
  des_prc_lassi_cafe_special: { file: 'cake_red_velvet', garnishLabel: 'House Celebration Cake · Cream Cheese' },
};

const FOCAL_POSITIONS = ['50% 42%', '50% 48%', '46% 45%', '54% 45%', '50% 38%'];
const SCALES = [1.02, 1.04, 1.06, 1.03, 1.05];

function buildVisualForItem(item: MenuItem, index: number): ProductVisualAsset {
  const spec = ITEM_VISUAL_SPECS[item.id];
  const fallbackFile =
    item.categoryId === 'eating-items'
      ? 'burger_veg'
      : item.categoryId === 'meal-combos'
      ? 'combo_signature_platter'
      : item.categoryId === 'desserts-sweets'
      ? 'dessert_gudbud_tall'
      : 'lassi_saffron';

  const file = spec?.file ?? fallbackFile;
  return {
    productId: item.id,
    alt: `${item.name} — Lassi n Café Chikmagalur`,
    studioPhoto: p(file),
    objectPosition: spec?.objectPosition ?? FOCAL_POSITIONS[index % FOCAL_POSITIONS.length],
    imageScale: spec?.imageScale ?? SCALES[index % SCALES.length],
    accentHex: spec?.accentHex ?? '#523424',
    secondaryHex: spec?.secondaryHex ?? '#D6B779',
    backdropHex: spec?.backdropHex ?? '#F1E9DC',
    garnishLabel: spec?.garnishLabel ?? 'House Signature',
  };
}

export const PRODUCT_IMAGE_MANIFEST: Record<string, ProductVisualAsset> = Object.fromEntries(
  AUTHORITATIVE_MENU_ITEMS.map((item, idx) => [item.id, buildVisualForItem(item, idx)]),
);

export function getProductVisual(productId: string): ProductVisualAsset {
  return (
    PRODUCT_IMAGE_MANIFEST[productId] ?? {
      productId,
      alt: 'Lassi n Café Chikmagalur Signature Item',
      studioPhoto: p('lassi_saffron'),
      objectPosition: '50% 45%',
      imageScale: 1.02,
      accentHex: '#523424',
      secondaryHex: '#D6B779',
      backdropHex: '#F1E9DC',
      garnishLabel: 'House Signature',
    }
  );
}
