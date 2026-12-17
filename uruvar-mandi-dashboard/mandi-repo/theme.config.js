// theme.config.js
// ---------------------------------------------------------------------------
// Theme-driven configuration for the Uruvar Mandi dashboard
// (Blinkit-style categorized home).
//
// SINGLE SOURCE OF TRUTH for:
//   1) the scrollable icon category tab bar,
//   2) the three visual themes (default / christmas / winter) as CSS-var sets,
//   3) how each tab maps to a theme + a product/collection filter tag,
//   4) the per-theme SECTION layout (what renders, in order),
//   5) helpers to resolve collections/products and format prices.
//
// It holds NO business logic. Cart, Mandi/Food toggle, Buying/Business/Consumer
// flows and navigation are passed into <MandiDashboard> as props and never
// reimplemented here.
// ---------------------------------------------------------------------------

/* =================================================================== *
 * 1. CATEGORY TABS  (scroll row under the search bar)
 *    `icon` is an emoji fallback; swap for your own <svg>/image per id.
 * =================================================================== */
export const CATEGORY_TABS = [
  { id: 'all',         label: 'All',         icon: '🛍️', theme: 'default',   filter: null          },
  { id: 'christmas',   label: 'Christmas',   icon: '🎄', theme: 'christmas', filter: 'christmas'   },
  { id: 'winter',      label: 'Winter',      icon: '❄️', theme: 'winter',    filter: 'winter'      },
  { id: 'electronics', label: 'Electronics', icon: '🎧', theme: 'catalog',   filter: 'electronics' },
  { id: 'beauty',      label: 'Beauty',      icon: '💄', theme: 'catalog',   filter: 'beauty'      },
  { id: 'gifting',     label: 'Gifting',     icon: '🎁', theme: 'catalog',   filter: 'gifting'     },
  { id: 'grocery',     label: 'Grocery',     icon: '🧺', theme: 'catalog',   filter: 'grocery'     },
];

export const DEFAULT_TAB_ID = 'all';

/* =================================================================== *
 * 2. THEMES
 *
 * Each theme exposes:
 *   vars     – CSS custom properties applied to the dashboard wrapper.
 *              Every child reads these via var(--mandi-*), so switching the
 *              theme restyles the whole screen with no per-component branching.
 *   hero     – themed hero banner config (null on the default theme).
 *   pills    – sub-category pill tabs (empty on the default theme).
 *   gridCols – default column count for category/sub-category grids.
 *   sections – ORDERED layout descriptor consumed by <MandiDashboard>.
 *
 * Section `type`s the renderer understands:
 *   'offers'      – WELCOME / "Offers for you" strip
 *   'bestsellers' – horizontal row of grouped quadrant collection cards
 *   'catGrid'     – category tile grid (single image + label)       {title, group, cols?}
 *   'hero'        – themed festive/cozy hero banner                 (uses theme.hero)
 *   'subCardGrid' – themed sub-category IMAGE cards                 {title, group, cols?}
 *   'promo'       – full-width promo card (e.g. Secret Santa)       {promo}
 *   'pills'       – sub-category pill tabs                          (uses theme.pills)
 *   'productRows' – pill-filtered horizontal product rows          {source}
 *   'subBanner'   – themed section banner + image-card grid         {title, subtitle, group, cols?}
 * =================================================================== */
export const THEMES = {
  /* -------- DEFAULT (All): URUVAR brand — green header, yellow accent ----
     Uruvar's identity is green #216D43 + yellow #FBC02D ("from soil to
     consumer"), the inverse of Blinkit's yellow header. The catalog tabs
     (Electronics / Beauty / Gifting / Grocery) inherit these vars. -------- */
  default: {
    key: 'default',
    headerStyle: 'brand',
    vars: {
      '--mandi-header-bg':       'linear-gradient(135deg,#2A8A54 0%,#216D43 55%,#17502F 115%)',
      '--mandi-header-ink':      '#FFFFFF',
      '--mandi-header-ink-soft': '#CDEBD9',
      '--mandi-accent':          '#216D43', // brand green (ADD, prices, active)
      '--mandi-accent-2':        '#FBC02D', // brand yellow (highlights)
      '--mandi-bg':              '#F6F7F5',
      '--mandi-surface':         '#FFFFFF',
      '--mandi-surface-alt':     '#F1F4F1',
      '--mandi-ink':             '#15241C',
      '--mandi-ink-soft':        '#6B7B72',
      '--mandi-line':            '#E7ECE8',
      '--mandi-pill-bg':         '#FFFFFF',
      '--mandi-pill-ink':        '#2B3A32',
      '--mandi-pill-active-bg':  '#216D43',
      '--mandi-pill-active-ink': '#FFFFFF',
      '--mandi-tab-active':      '#216D43',
      '--mandi-price':           '#15241C',
      '--mandi-mrp':             '#9AA7A0',
      '--mandi-badge-bg':        '#1E66FF', // OFF% badge (blue, like Blinkit)
      '--mandi-badge-ink':       '#FFFFFF',
      '--mandi-add-bg':          '#FFFFFF',
      '--mandi-add-ink':         '#216D43',
      '--mandi-add-border':      '#A7D3B8',
      '--mandi-tile-bg':         '#EAF4EE',
      '--mandi-hero-ink':        '#15241C',
    },
    hero: null,
    pills: [],
    gridCols: 4,
    sections: [
      { type: 'offers' },
      { type: 'bestsellers', title: 'Bestsellers' },
      { type: 'catGrid', title: 'Grocery & Kitchen',      group: 'grocery' },
      { type: 'catGrid', title: 'Snacks & Drinks',        group: 'snacks'  },
      { type: 'catGrid', title: 'Beauty & Personal Care', group: 'beauty'  },
      { type: 'catGrid', title: 'Household Essentials',    group: 'household' },
    ],
  },

  /* -------- CATALOG: default yellow header, product-row layout --------
     Used by the plain category tabs (Electronics / Beauty / Gifting /
     Grocery): same brand header as "All", but the body is product rows
     grouped by each product's own sub-category. -------------------------- */
  catalog: {
    key: 'catalog',
    headerStyle: 'brand',
    vars: { /* inherits the default theme's vars at runtime (see getThemeForTab) */ },
    hero: null,
    pills: [],
    gridCols: 4,
    sections: [
      { type: 'productRows', source: 'catalog' },
    ],
  },

  /* -------- CHRISTMAS: deep green + red / gold -------- */
  christmas: {
    key: 'christmas',
    headerStyle: 'festive',
    vars: {
      '--mandi-header-bg':       'linear-gradient(135deg,#0E5C3A 0%,#0C4A30 52%,#7E1A1A 118%)',
      '--mandi-header-ink':      '#FFFFFF',
      '--mandi-header-ink-soft': '#F3E2C2',
      '--mandi-accent':          '#C62828',
      '--mandi-accent-2':        '#D4AF37',
      '--mandi-bg':              '#FBF4EE',
      '--mandi-surface':         '#FFFFFF',
      '--mandi-surface-alt':     '#F6E9E3',
      '--mandi-ink':             '#2A1A17',
      '--mandi-ink-soft':        '#8A6A5F',
      '--mandi-line':            '#EAD9CC',
      '--mandi-pill-bg':         '#FFFFFF',
      '--mandi-pill-ink':        '#0E5C3A',
      '--mandi-pill-active-bg':  '#0E5C3A',
      '--mandi-pill-active-ink': '#FFFFFF',
      '--mandi-tab-active':      '#D4AF37',
      '--mandi-price':           '#2A1A17',
      '--mandi-mrp':             '#B6A99F',
      '--mandi-badge-bg':        '#C62828',
      '--mandi-badge-ink':       '#FFFFFF',
      '--mandi-add-bg':          '#FFFFFF',
      '--mandi-add-ink':         '#0E5C3A',
      '--mandi-add-border':      '#BBD9C6',
      '--mandi-tile-bg':         '#8E1B1B',
      '--mandi-hero-ink':        '#FFFFFF',
    },
    hero: {
      eyebrow: "'TIS THE TIME FOR A JOLLY",
      title: 'CHRISTMAS',
      subtitle: 'Trees, decor, gifts & treats for the season',
      gradient: 'linear-gradient(120deg,#0E5C3A 0%,#0C4A30 48%,#7E1A1A 120%)',
      sparkle: '#D4AF37',
      emoji: '🎄',
    },
    pills: [
      { id: 'top-picks',   label: 'Top Picks',             sub: null       },
      { id: 'gift-wrap',   label: 'Gift Wrapping',         sub: 'giftwrap' },
      { id: 'trees',       label: 'Christmas Trees',       sub: 'trees'    },
      { id: 'wreath',      label: 'Wreath & Garland',      sub: 'wreath'   },
      { id: 'stocking',    label: 'Stocking',              sub: 'stocking' },
      { id: 'chocolates',  label: 'Cakes & Chocolates',    sub: 'choc'     },
    ],
    gridCols: 3,
    sections: [
      { type: 'hero' },
      { type: 'subCardGrid', title: 'Shop the festive store', group: 'christmas', cols: 3 },
      { type: 'pills' },
      { type: 'productRows', source: 'christmas' },
      { type: 'subBanner', title: 'Gifts by Type', subtitle: 'Browse gifts by category',
        group: 'christmas-gifts', cols: 3,
        gradient: 'linear-gradient(90deg,#7E1A1A 0%,#9B2222 100%)' },
    ],
  },

  /* -------- WINTER: cool slate / icy blue -------- */
  winter: {
    key: 'winter',
    headerStyle: 'cool',
    vars: {
      '--mandi-header-bg':       'linear-gradient(135deg,#2E5A8C 0%,#3C78B5 50%,#9FD8F5 135%)',
      '--mandi-header-ink':      '#FFFFFF',
      '--mandi-header-ink-soft': '#E2F0FB',
      '--mandi-accent':          '#0E7490',
      '--mandi-accent-2':        '#7DD3FC',
      '--mandi-bg':              '#F2F6FA',
      '--mandi-surface':         '#FFFFFF',
      '--mandi-surface-alt':     '#E7EEF5',
      '--mandi-ink':             '#15222E',
      '--mandi-ink-soft':        '#5C6B79',
      '--mandi-line':            '#DCE5EE',
      '--mandi-pill-bg':         '#FFFFFF',
      '--mandi-pill-ink':        '#334155',
      '--mandi-pill-active-bg':  '#0E7490',
      '--mandi-pill-active-ink': '#FFFFFF',
      '--mandi-tab-active':      '#0E7490',
      '--mandi-price':           '#15222E',
      '--mandi-mrp':             '#9AA7B2',
      '--mandi-badge-bg':        '#1E66FF',
      '--mandi-badge-ink':       '#FFFFFF',
      '--mandi-add-bg':          '#FFFFFF',
      '--mandi-add-ink':         '#0E7490',
      '--mandi-add-border':      '#BBDDEC',
      '--mandi-tile-bg':         '#DCEEFB',
      '--mandi-hero-ink':        '#FFFFFF',
    },
    hero: {
      eyebrow: 'GET READY FOR',
      title: 'WINTERS',
      subtitle: 'Heaters, warmers, woollens & skincare',
      gradient: 'linear-gradient(120deg,#2E5A8C 0%,#3C78B5 55%,#0E7490 125%)',
      sparkle: '#DCEEFB',
      emoji: '🧣',
    },
    pills: [
      { id: 'all-winter', label: 'All',               sub: null       },
      { id: 'heaters',    label: 'Heaters & Kettles', sub: 'heaters'  },
      { id: 'apparel',    label: 'Apparel',           sub: 'apparel'  },
      { id: 'skincare',   label: 'Balms & Skincare',  sub: 'skincare' },
      { id: 'bedding',    label: 'Bedding',           sub: 'bedding'  },
    ],
    gridCols: 3,
    sections: [
      { type: 'hero' },
      { type: 'subCardGrid', title: 'Shop winter essentials', group: 'winter', cols: 3 },
      { type: 'pills' },
      { type: 'productRows', source: 'winter' },
      { type: 'subBanner', title: 'Warm inner layers', subtitle: 'Thermals for the family',
        group: 'winter-apparel', cols: 3,
        gradient: 'linear-gradient(90deg,#2E5A8C 0%,#3C78B5 100%)' },
    ],
  },
};

/* =================================================================== *
 * 3. TAB -> THEME RESOLUTION
 * =================================================================== */
export function getTab(tabId) {
  return CATEGORY_TABS.find((t) => t.id === tabId) || CATEGORY_TABS[0];
}
export function getThemeForTab(tabId) {
  const tab = getTab(tabId);
  const theme = THEMES[tab.theme] || THEMES.default;
  // A theme with no vars of its own (e.g. 'catalog') inherits the brand header.
  if (!theme.vars || Object.keys(theme.vars).length === 0) {
    return { ...theme, vars: THEMES.default.vars };
  }
  return theme;
}

/* =================================================================== *
 * 4. DATA RESOLUTION + FILTERING  (all with safe, non-empty fallbacks)
 *
 *  product   = { id, name, image?, price, mrp?, unit?, rating?, ratingCount?,
 *                eta?, ribbon?, theme?, category?, tags?, subcategory?, group? }
 *  collection= { id, title, image?, thumbs?:[img…], count?, theme?, group?,
 *                kind?: 'bestseller' | 'tile' | 'festive' }
 *
 *  Nothing is required. Untagged items still appear under "All" and act as the
 *  fallback whenever a filter would otherwise empty the screen — so the UI
 *  never renders a broken empty state.
 * =================================================================== */
function asArray(v) { return v == null ? [] : (Array.isArray(v) ? v : [v]); }
function tagSet(o) {
  return new Set(
    [...asArray(o.theme), ...asArray(o.category), ...asArray(o.tags), o.group]
      .filter(Boolean).map((s) => String(s).toLowerCase())
  );
}

// Products for the active tab. null filter (All) => everything.
export function filterByTab(products, tabId) {
  const list = Array.isArray(products) ? products : [];
  const tab = getTab(tabId);
  if (!tab.filter) return list;
  const want = String(tab.filter).toLowerCase();
  const hit = list.filter((p) => tagSet(p).has(want));
  return hit.length ? hit : list;
}

// Narrow to a sub-category pill. null sub => keep all.
export function filterBySub(products, sub) {
  const list = Array.isArray(products) ? products : [];
  if (!sub) return list;
  const want = String(sub).toLowerCase();
  const hit = list.filter((p) => String(p.subcategory || '').toLowerCase() === want);
  return hit.length ? hit : list;
}

// Collections of a given kind for a group/theme (bestsellers, tiles, festive cards).
export function collectionsFor(collections, { kind, group } = {}) {
  const list = Array.isArray(collections) ? collections : [];
  let out = list;
  if (kind)  out = out.filter((c) => (c.kind || 'tile') === kind);
  if (group) {
    const want = String(group).toLowerCase();
    const g = out.filter((c) => tagSet(c).has(want));
    out = g.length ? g : out;
  }
  return out;
}

function humanize(key) {
  return String(key).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// Group a product list into { title, items[] } rows.
//   • With pills: one row per pill sub-category (the themed Christmas/Winter view).
//   • Without pills: one row per distinct product.subcategory (the catalog view),
//     untagged items collected under "Top Picks".
// Always non-empty when there are products, so no row-section ever breaks.
export function groupBySubcategory(products, pills) {
  const list = Array.isArray(products) ? products : [];
  if (!list.length) return [];

  if (pills && pills.length) {
    const rows = [];
    pills.forEach((pill) => {
      if (!pill.sub) return;
      const items = list.filter(
        (p) => String(p.subcategory || '').toLowerCase() === pill.sub
      );
      if (items.length) rows.push({ id: pill.id, title: pill.label, items });
    });
    if (!rows.length) rows.push({ id: 'all', title: 'Top Picks', items: list });
    return rows;
  }

  // No pills -> group by the products' own subcategory, preserving first-seen order.
  const order = [];
  const map = new Map();
  list.forEach((p) => {
    const key = p.subcategory ? String(p.subcategory) : '__top';
    if (!map.has(key)) { map.set(key, []); order.push(key); }
    map.get(key).push(p);
  });
  return order.map((key) => ({
    id: key,
    title: key === '__top' ? 'Top deals' : (map.get(key)[0].subLabel || humanize(key)),
    items: map.get(key),
  }));
}

/* =================================================================== *
 * 5. CONSISTENT INTEGER PRICE FORMATTING (Indian grouping)
 * =================================================================== */
export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  return '₹' + n.toLocaleString('en-IN');
}
export function discountPct(price, mrp) {
  const p = Number(price) || 0, m = Number(mrp) || 0;
  if (!m || m <= p) return 0;
  return Math.round(((m - p) / m) * 100);
}

/* =================================================================== *
 * 6. TYPO-TOLERANT SEARCH  (fuzzy, dependency-free)
 *
 *    searchProducts(products, "cocolat") -> chocolate items, etc.
 *    Matching is per word: an exact substring scores highest; otherwise a
 *    prefix match, otherwise a Levenshtein edit-distance within a tolerance
 *    that scales with word length (so short words allow 1 typo, longer words
 *    allow more). Every query term must match something, which keeps results
 *    precise. Swap this for a server call later — the UI contract is the same.
 * =================================================================== */
function normalize(s) {
  return String(s || '').toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')   // strip diacritics
    .replace(/[^a-z0-9\s]/g, ' ')      // punctuation -> space
    .replace(/\s+/g, ' ').trim();
}
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}
const typoTolerance = (len) => (len <= 3 ? 1 : len <= 6 ? 2 : 3);

function productTokens(p) {
  return normalize(
    [p.name, p.unit, p.ribbon, ...asArray(p.category), ...asArray(p.tags), p.subcategory, p.group]
      .filter(Boolean).join(' ')
  ).split(' ').filter(Boolean);
}

export function searchProducts(products, query, { limit = 40 } = {}) {
  const list = Array.isArray(products) ? products : [];
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(' ').filter(Boolean);
  const scored = [];

  for (const p of list) {
    const tokens = productTokens(p);
    const hay = tokens.join(' ');
    let total = 0, matched = 0;

    for (const term of terms) {
      let best = 0;
      if (hay.includes(term)) {
        best = 1;                                   // exact substring
      } else {
        const tol = typoTolerance(term.length);
        for (const tok of tokens) {
          if (tok.length < 2) continue;             // ignore 1-char tokens ("c" in "type-c")
          if (Math.min(tok.length, term.length) >= 3 &&
              (tok.startsWith(term) || term.startsWith(tok))) { best = Math.max(best, 0.9); continue; }
          const d = levenshtein(term, tok);         // fuzzy per word
          if (d <= tol) best = Math.max(best, 1 - d / Math.max(term.length, tok.length));
        }
      }
      if (best > 0) { matched++; total += best; }
    }

    if (matched === terms.length) scored.push({ p, score: total / terms.length });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.p);
}
