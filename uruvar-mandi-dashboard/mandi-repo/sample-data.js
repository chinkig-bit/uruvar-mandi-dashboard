// sample-data.js
// ---------------------------------------------------------------------------
// DEMO content only — so <MandiDashboard> renders standalone and the preview
// looks like the real app. Replace `products`, `collections` and `offers` with
// your live catalogue (same shapes; see theme.config.js §4). Images here are
// inline SVG data-URIs (an emoji on a tint) so there are zero asset deps.
// ---------------------------------------------------------------------------

// tiny inline placeholder image: emoji on a tinted square
function ph(emoji, bg = '#EAF4EE') {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>` +
    `<rect width='120' height='120' rx='16' fill='${bg}'/>` +
    `<text x='60' y='78' font-size='54' text-anchor='middle'>${emoji}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
const quad = (e, bg) => [ph(e, bg), ph(e, bg), ph(e, bg), ph(e, bg)];

/* ----------------------------- OFFERS ------------------------------ */
export const offers = [
  { id: 'o1', emoji: '🎉', title: 'Flat ₹50 OFF', subtitle: 'On first order above ₹199' },
  { id: 'o2', emoji: '🛵', title: 'FREE delivery', subtitle: 'On all your orders' },
  { id: 'o3', emoji: '💳', title: '10% cashback', subtitle: 'Paying via UPI' },
];

/* -------------------------- COLLECTIONS ---------------------------- */
export const collections = [
  // Bestsellers — grouped quadrant cards
  { id: 'bs1', kind: 'bestseller', title: 'Chips & Namkeen',    count: 476, thumbs: quad('🥔', '#FFF4DD') },
  { id: 'bs2', kind: 'bestseller', title: 'Vegetables & Fruits', count: 205, thumbs: quad('🥦', '#E7F6E9') },
  { id: 'bs3', kind: 'bestseller', title: 'Dairy & Bread',       count: 27,  thumbs: quad('🥛', '#EAF2FB') },
  { id: 'bs4', kind: 'bestseller', title: 'Bakery & Biscuits',   count: 229, thumbs: quad('🍪', '#FBEEDD') },
  { id: 'bs5', kind: 'bestseller', title: 'Drinks & Juices',     count: 212, thumbs: quad('🧃', '#FDE7E7') },
  { id: 'bs6', kind: 'bestseller', title: 'Oil, Ghee & Masala',  count: 209, thumbs: quad('🫙', '#FFF0D6') },

  // Grocery & Kitchen tiles
  ...[
    ['Vegetables & Fruits', '🥬'], ['Atta, Rice & Dal', '🌾'], ['Oil, Ghee & Masala', '🫙'],
    ['Dairy, Bread & Eggs', '🥚'], ['Bakery & Biscuits', '🍞'], ['Dry Fruits & Cereals', '🥜'],
    ['Chicken, Meat & Fish', '🍗'], ['Kitchenware & Appliances', '🍳'],
  ].map(([t, e], i) => ({ id: 'g' + i, kind: 'tile', group: 'grocery', title: t, image: ph(e, '#E7F6E9') })),

  // Snacks & Drinks tiles
  ...[
    ['Chips & Namkeen', '🥔'], ['Sweets & Chocolates', '🍫'], ['Drinks & Juices', '🧃'],
    ['Tea, Coffee & Milk', '☕'], ['Instant Food', '🍜'], ['Sauces & Spreads', '🥫'],
    ['Paan Corner', '🍃'], ['Ice Creams & More', '🍨'],
  ].map(([t, e], i) => ({ id: 's' + i, kind: 'tile', group: 'snacks', title: t, image: ph(e, '#FFF4DD') })),

  // Beauty & Personal Care tiles
  ...[
    ['Bath & Body', '🧴'], ['Hair', '💇'], ['Skin & Face', '🧼'], ['Beauty & Cosmetics', '💄'],
    ['Feminine Hygiene', '🌸'], ['Baby Care', '🍼'], ['Health & Pharma', '💊'], ['Grooming', '🪒'],
  ].map(([t, e], i) => ({ id: 'b' + i, kind: 'tile', group: 'beauty', title: t, image: ph(e, '#FDE7F1') })),

  // Household Essentials tiles
  ...[
    ['Cleaning Essentials', '🧽'], ['Lifestyle', '🛋️'], ['Repellents', '🦟'],
    ['Stationery & Games', '✏️'], ['Pet Care', '🐾'], ['Electronics', '🔌'],
    ['Pooja Needs', '🪔'], ['Hardware', '🔧'],
  ].map(([t, e], i) => ({ id: 'h' + i, kind: 'tile', group: 'household', title: t, image: ph(e, '#EAF2FB') })),

  // Christmas festive cards
  ...[
    ['Trees & Santa Caps', '🎄'], ['Ornaments & Wreaths', '🎀'], ['Kids, Toys & Games', '🧸'],
    ['Plum Cakes & Chocolates', '🍰'], ['Christmas Party', '🥂'], ['Secret Santa Gifts', '🎁'],
  ].map(([t, e], i) => ({ id: 'cf' + i, kind: 'festive', group: 'christmas', title: t, image: ph(e, '#7E1A1A') })),

  // Christmas "Gifts by Type" cards
  ...[
    ['Tech Gadgets', '🎧'], ['Fragrance', '🌹'], ['Beauty & Makeup', '💄'],
    ['Home Gifts', '🏠'], ['Chocolates', '🍫'], ['Small Stuffers', '🧦'],
  ].map(([t, e], i) => ({ id: 'cg' + i, kind: 'festive', group: 'christmas-gifts', title: t, image: ph(e, '#F3E2C2') })),

  // Winter festive cards
  ...[
    ['Winter Wear', '🧥'], ['Body Care', '🧴'], ['Lip & Eye Care', '💋'],
    ['Cough & Cold', '🤧'], ['Heaters & Geysers', '🔥'], ['Winter Food', '🍲'],
  ].map(([t, e], i) => ({ id: 'wf' + i, kind: 'festive', group: 'winter', title: t, image: ph(e, '#DCEEFB') })),

  // Winter apparel ("Warm inner layers") cards
  ...[
    ['Mens Thermals', '👕'], ['Womens Thermals', '👚'], ['Kids Thermals', '🧒'],
  ].map(([t, e], i) => ({ id: 'wa' + i, kind: 'festive', group: 'winter-apparel', title: t, image: ph(e, '#DCEEFB') })),
];

/* ---------------------------- PRODUCTS ----------------------------- */
const P = (o) => ({ rating: 4.3, ratingCount: 284, ...o });

export const products = [
  // --- Christmas ---
  P({ id: 'c1', theme: 'christmas', subcategory: 'trees', name: 'Snow Ridged Christmas Tree with Decoration (Artificial)', unit: '0.8 ft', price: 149, mrp: 299, image: ph('🎄', '#E7F6E9'), ribbon: 'Price Drop' }),
  P({ id: 'c2', theme: 'christmas', subcategory: 'trees', name: 'Snow Flocked Pine Christmas Tree with Stand', unit: '4 ft', price: 199, mrp: 799, image: ph('🎄', '#E7F6E9') }),
  P({ id: 'c3', theme: 'christmas', subcategory: 'giftwrap', name: 'Archies Christmas Bells Gift Wrapping Paper (Multi)', unit: '5 pcs', price: 79, mrp: 125, image: ph('🎁', '#FDE7E7'), ribbon: '36% OFF' }),
  P({ id: 'c4', theme: 'christmas', subcategory: 'giftwrap', name: 'Paperpep Christmas Themed Paper Gift Bag (Red)', unit: '1 pc', price: 79, mrp: 125, image: ph('🛍️', '#FDE7E7') }),
  P({ id: 'c5', theme: 'christmas', subcategory: 'wreath', name: 'Lush Faux Green Boxwood Christmas Wreath', unit: '10"', price: 269, mrp: 499, image: ph('🎀', '#E7F6E9') }),
  P({ id: 'c6', theme: 'christmas', subcategory: 'wreath', name: 'Red Berry Pine Door Wreath with Bow', unit: '12"', price: 349, mrp: 699, image: ph('🌿', '#E7F6E9') }),
  P({ id: 'c7', theme: 'christmas', subcategory: 'stocking', name: 'Santa Hanging Christmas Stocking (Felt)', unit: '1 pc', price: 99, mrp: 199, image: ph('🧦', '#FDE7E7') }),
  P({ id: 'c8', theme: 'christmas', subcategory: 'choc', name: 'CakeZone Classic Plum Cake (Eggless)', unit: '150 g', price: 99, mrp: 180, image: ph('🍰', '#FBEEDD'), ribbon: 'Top Rated' }),
  P({ id: 'c9', theme: 'christmas', subcategory: 'choc', name: 'Britannia Festive Plum Cake', unit: '250 g', price: 109, mrp: 150, image: ph('🎂', '#FBEEDD') }),
  P({ id: 'c10', theme: 'christmas', name: 'Secret Santa Surprise Gift Box', unit: '1 box', price: 299, mrp: 499, image: ph('🎁', '#FDE7E7') }),
  P({ id: 'c11', theme: 'christmas', subcategory: 'choc', name: 'Cadbury Dairy Milk Silk Chocolate Bar', unit: '150 g', price: 165, mrp: 200, image: ph('🍫', '#FBEEDD'), tags: ['chocolate'] }),

  // --- Winter ---
  P({ id: 'w1', theme: 'winter', subcategory: 'heaters', name: 'Warmfinity Electric Hot Water Bag', unit: '1 unit', price: 250, mrp: 399, image: ph('♨️', '#EAF2FB'), ribbon: 'Trending' }),
  P({ id: 'w2', theme: 'winter', subcategory: 'heaters', name: 'Lifelong Portable Room Heater 2000 W', unit: '2000 W', price: 998, mrp: 1600, image: ph('🔥', '#EAF2FB'), ratingCount: 2493 }),
  P({ id: 'w3', theme: 'winter', subcategory: 'heaters', name: 'Pigeon Stainless Steel Electric Kettle', unit: '1.5 L', price: 549, mrp: 995, image: ph('🫖', '#EAF2FB') }),
  P({ id: 'w4', theme: 'winter', subcategory: 'apparel', name: 'Mens Cotton Thermal Full Sleeve Vest', unit: 'L', price: 399, mrp: 799, image: ph('👕', '#EAF2FB') }),
  P({ id: 'w5', theme: 'winter', subcategory: 'apparel', name: 'Womens Fleece Thermal Legging', unit: 'M', price: 449, mrp: 899, image: ph('👖', '#EAF2FB') }),
  P({ id: 'w6', theme: 'winter', subcategory: 'skincare', name: 'Nivea Soft Light Moisturiser for Winter', unit: '100 ml', price: 179, mrp: 250, image: ph('🧴', '#EAF2FB'), ribbon: 'Price Drop' }),
  P({ id: 'w7', theme: 'winter', subcategory: 'skincare', name: 'Himalaya Lip Balm Winter Care', unit: '10 g', price: 99, mrp: 130, image: ph('💄', '#EAF2FB') }),
  P({ id: 'w8', theme: 'winter', subcategory: 'bedding', name: 'Heavy Winter Reversible Blanket (Double)', unit: '1 pc', price: 899, mrp: 1799, image: ph('🛏️', '#EAF2FB') }),
  P({ id: 'w9', theme: 'winter', subcategory: 'bedding', name: 'Soft Comforter Dohar AC Quilt', unit: '1 pc', price: 699, mrp: 1399, image: ph('🧶', '#EAF2FB') }),

  // --- Electronics (catalog) ---
  P({ id: 'e1', theme: 'electronics', subcategory: 'audio', name: 'Dubstep Squad M7 Wired Earphones', unit: '3.5 mm Jack', price: 129, mrp: 499, image: ph('🎧', '#EDE9FE') }),
  P({ id: 'e2', theme: 'electronics', subcategory: 'audio', name: 'Portronics Conch Theta Type-C Wired', unit: '1 unit', price: 301, mrp: 799, image: ph('🎧', '#EDE9FE') }),
  P({ id: 'e3', theme: 'electronics', subcategory: 'charging', name: 'boAt 10000 mAh Power Bank 20W', unit: '1 unit', price: 999, mrp: 1999, image: ph('🔋', '#EDE9FE'), ribbon: 'Top deal' }),
  P({ id: 'e4', theme: 'electronics', subcategory: 'charging', name: 'Type-C Fast Charging Cable 65W', unit: '1 m', price: 149, mrp: 399, image: ph('🔌', '#EDE9FE') }),
  P({ id: 'e5', theme: 'electronics', subcategory: 'lighting', name: 'Panda Night Decorative Lamp (USB)', unit: '1 unit', price: 408, mrp: 999, image: ph('💡', '#EDE9FE') }),
  P({ id: 'e6', theme: 'electronics', subcategory: 'lighting', name: '3D Galaxy Crystal Ball Night Lamp', unit: '1 unit', price: 189, mrp: 599, image: ph('🔮', '#EDE9FE') }),

  // --- Beauty (catalog) ---
  P({ id: 'y1', theme: 'beauty', subcategory: 'fragrance', name: 'Bla Bli Blu Old Money Perfume (Fruity, Woody)', unit: '30 ml', price: 198, mrp: 275, image: ph('🌹', '#FDE7F1') }),
  P({ id: 'y2', theme: 'beauty', subcategory: 'skincare', name: 'Boroplus Doodh Kesar Moisturising Body Lotion', unit: '400 ml', price: 199, mrp: 275, image: ph('🧴', '#FDE7F1') }),
  P({ id: 'y3', theme: 'beauty', subcategory: 'makeup', name: 'Matte Liquid Lipstick Long Stay', unit: '1 unit', price: 249, mrp: 499, image: ph('💄', '#FDE7F1'), ribbon: 'Bestseller' }),
  P({ id: 'y4', theme: 'beauty', subcategory: 'skincare', name: 'Vitamin C Face Serum Brightening', unit: '30 ml', price: 299, mrp: 699, image: ph('🧪', '#FDE7F1') }),

  // --- Gifting (catalog) ---
  P({ id: 'f1', theme: 'gifting', subcategory: 'home-living', name: 'Scented Soy Candle Gift Set', unit: '3 pcs', price: 349, mrp: 699, image: ph('🕯️', '#FFF0D6') }),
  P({ id: 'f2', theme: 'gifting', subcategory: 'plants', name: 'Fresh Rose Bouquet with Wrap', unit: '1 bunch', price: 299, mrp: 499, image: ph('💐', '#FFF0D6') }),
  P({ id: 'f3', theme: 'gifting', subcategory: 'jewellery', name: 'Fine Jewellery Pendant Gift Box', unit: '1 unit', price: 599, mrp: 1299, image: ph('💍', '#FFF0D6') }),
  P({ id: 'f4', theme: 'gifting', subcategory: 'toys', name: 'Cuddly Plush Teddy Bear', unit: 'Medium', price: 399, mrp: 799, image: ph('🧸', '#FFF0D6') }),

  // --- Grocery (catalog) ---
  P({ id: 'gr1', theme: 'grocery', subcategory: 'staples', name: 'Aashirvaad Select Sharbati Atta', unit: '5 kg', price: 285, mrp: 340, image: ph('🌾', '#E7F6E9') }),
  P({ id: 'gr2', theme: 'grocery', subcategory: 'dairy', name: 'Amul Gold Full Cream Milk', unit: '500 ml', price: 34, mrp: 36, image: ph('🥛', '#E7F6E9') }),
  P({ id: 'gr3', theme: 'grocery', subcategory: 'snacks', name: "Lay's Classic Salted Chips", unit: '52 g', price: 20, mrp: 20, image: ph('🥔', '#E7F6E9') }),
  P({ id: 'gr4', theme: 'grocery', subcategory: 'staples', name: 'Fortune Sunlite Refined Sunflower Oil', unit: '1 L', price: 149, mrp: 180, image: ph('🫗', '#E7F6E9') }),
];
