// MandiDashboard.jsx
// ---------------------------------------------------------------------------
// Blinkit-style, theme-driven categorized home for Uruvar Mandi.
//
// Stack: React (web) + Tailwind. Theming is pure CSS variables (see
// theme.config.js), so switching the active category tab restyles the whole
// screen with no per-component branching.
//
// BUSINESS LOGIC IS NOT REIMPLEMENTED HERE. Everything stateful is a prop with
// a sensible internal fallback so the component also runs standalone:
//   • Mandi/Food toggle ...... marketplace / onMarketplaceChange
//   • Buying/Business/Consumer  flow / onFlowChange
//   • Cart / add-to-cart ...... cart / onAddToCart / onDecrement
//   • Bottom nav .............. activeNav / onNavChange / navItems
//   • Search / location / lang  searchValue, onSearchChange, location, language…
//
// Data is passed in (shapes documented in theme.config.js §4):
//   • products    : Product[]
//   • collections : Collection[]   (bestseller quadrants, category tiles, festive cards)
// Both default to [] — the dynamic filters fall back safely so nothing breaks.
// ---------------------------------------------------------------------------

import React, { useMemo, useState } from 'react';
import {
  CATEGORY_TABS, DEFAULT_TAB_ID, getTab, getThemeForTab,
  filterByTab, filterBySub, collectionsFor, groupBySubcategory,
  formatPrice, discountPct, searchProducts,
} from './theme.config';

/* --- tiny controlled/uncontrolled helper ------------------------------- */
function useMaybeControlled(value, fallback) {
  const [internal, setInternal] = useState(fallback);
  const isControlled = value !== undefined;
  return [isControlled ? value : internal, setInternal, isControlled];
}

/* ===================================================================== *
 *  ICONS (inline SVG so there are no asset deps; swap freely)
 * ===================================================================== */
const I = {
  search:  (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="m20 20-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>),
  mic:     (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>),
  chevron: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  bell:    (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M10 20a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="2"/></svg>),
  heart:   (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>),
  clock:   (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2"/><path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>),
  star:    (p) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3Z"/></svg>),
  home:    (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 11 12 4l8 7M6 10v9h12v-9" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>),
  grid:    (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/><rect x="13" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/><rect x="4" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/><rect x="13" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2"/></svg>),
  bag:     (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M6 8h12l-1 11H7L6 8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M9 8a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="2"/></svg>),
  user:    (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/><path d="M4 20a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>),
};
const NAV_ICONS = { home: I.home, market: I.grid, orders: I.bag, profile: I.user };

/* ===================================================================== *
 *  HEADER  (location + ETA + profile, Mandi/Food toggle, search, lang)
 * ===================================================================== */
function Header({
  location, onLocationPress,
  marketplace, onMarketplaceChange, marketplaceOptions,
  searchValue, onSearchChange, searchPlaceholder,
  language, onLanguagePress, onNotificationsPress,
}) {
  return (
    <div style={{ background: 'var(--mandi-header-bg)' }}
         className="px-4 pt-3 pb-2 text-[color:var(--mandi-header-ink)]">
      {/* row 1: brand + location  /  language + notifications + profile */}
      <div className="flex items-start justify-between gap-3">
        <button onClick={onLocationPress} className="text-left min-w-0">
          <div className="text-[11px] font-bold tracking-wide opacity-85">Uruvar Mandi · Delivery to</div>
          <div className="flex items-center gap-1 text-[17px] leading-tight font-extrabold max-w-[62vw] mt-0.5">
            <span className="truncate">{location}</span>
            <I.chevron className="w-4 h-4 shrink-0" />
          </div>
        </button>

        <div className="flex items-center gap-2 pt-1">
          <button onClick={onLanguagePress}
                  className="h-8 px-2.5 rounded-full bg-black/10 text-[12px] font-bold">
            {language}
          </button>
          <button onClick={onNotificationsPress}
                  className="h-8 w-8 grid place-items-center rounded-full bg-black/10">
            <I.bell className="w-4 h-4" />
          </button>
          <div className="h-8 w-8 grid place-items-center rounded-full bg-black/15">
            <I.user className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* row 2: Mandi / Food marketplace toggle (preserved app control) */}
      <div className="mt-3 inline-flex p-0.5 rounded-full bg-black/10">
        {marketplaceOptions.map((opt) => {
          const active = opt.id === marketplace;
          return (
            <button key={opt.id} onClick={() => onMarketplaceChange(opt.id)}
              className={'h-8 px-4 rounded-full text-[13px] font-bold transition ' +
                (active ? 'bg-white text-[color:var(--mandi-accent)] shadow' : 'text-[color:var(--mandi-header-ink)]/90')}>
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* row 3: search */}
      <div className="mt-3">
        <div className="flex items-center gap-2 h-11 px-3 rounded-xl bg-white shadow-sm">
          <I.search className="w-5 h-5 text-[color:var(--mandi-ink-soft)]" />
          <input
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="flex-1 bg-transparent outline-none text-[14px] text-[color:var(--mandi-ink)] placeholder:text-[color:var(--mandi-ink-soft)]"
          />
          <span className="w-px h-5 bg-[color:var(--mandi-line)]" />
          <I.mic className="w-5 h-5 text-[color:var(--mandi-accent)]" />
        </div>
      </div>
    </div>
  );
}

/* ===================================================================== *
 *  FLOW TABS  (preserved app control)
 *  "Buying" context with two buyer options: Business / Consumer.
 * ===================================================================== */
function FlowTabs({ flow, onFlowChange, options }) {
  return (
    <div className="px-4 py-2 bg-[color:var(--mandi-surface)] border-b border-[color:var(--mandi-line)]">
      <div className="flex items-center gap-2.5">
        <span className="text-[12px] font-extrabold text-[color:var(--mandi-ink)]">Buying</span>
        <span className="w-px h-4 bg-[color:var(--mandi-line)]" />
        <div className="inline-flex gap-1 p-0.5 rounded-lg bg-[color:var(--mandi-surface-alt)]">
          {options.map((o) => {
            const active = o.id === flow;
            return (
              <button key={o.id} onClick={() => onFlowChange(o.id)}
                className={'h-8 px-4 rounded-md text-[12.5px] font-semibold transition ' +
                  (active
                    ? 'bg-[color:var(--mandi-accent)] text-white'
                    : 'text-[color:var(--mandi-ink-soft)]')}>
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ===================================================================== *
 *  CATEGORY TABS  (scrollable, icon over label; drives the theme)
 * ===================================================================== */
function CategoryTabs({ tabs, activeTabId, onTabChange }) {
  return (
    <div className="sticky top-0 z-20 bg-[color:var(--mandi-surface)] border-b border-[color:var(--mandi-line)]">
      <div className="flex gap-1 px-2 overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const active = t.id === activeTabId;
          return (
            <button key={t.id} onClick={() => onTabChange(t.id)}
              className="flex flex-col items-center gap-1 min-w-[64px] px-2 pt-2 pb-1.5">
              <span className="text-xl leading-none">{t.icon}</span>
              <span className={'text-[11px] font-semibold whitespace-nowrap ' +
                (active ? 'text-[color:var(--mandi-ink)]' : 'text-[color:var(--mandi-ink-soft)]')}>
                {t.label}
              </span>
              <span className={'h-[3px] w-full rounded-full ' +
                (active ? 'bg-[color:var(--mandi-tab-active)]' : 'bg-transparent')} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ===================================================================== *
 *  OFFERS STRIP  (default theme "Welcome / Offers for you")
 * ===================================================================== */
function OffersStrip({ offers }) {
  if (!offers || !offers.length) return null;
  return (
    <div style={{ background: 'var(--mandi-header-bg)' }} className="px-4 pt-2 pb-4">
      <div className="text-center text-[11px] font-extrabold tracking-[0.2em] text-[color:var(--mandi-accent-2)] mb-2">
        OFFERS FOR YOU
      </div>
      <div className="flex gap-3 overflow-x-auto no-scrollbar">
        {offers.map((o) => (
          <div key={o.id}
            className="flex items-center gap-3 shrink-0 min-w-[220px] bg-white rounded-xl px-3 py-2.5 shadow-sm">
            <div className="text-2xl">{o.emoji}</div>
            <div>
              <div className="text-[13px] font-extrabold text-[color:var(--mandi-ink)] leading-tight">{o.title}</div>
              <div className="text-[11px] text-[color:var(--mandi-ink-soft)]">{o.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================== *
 *  BESTSELLERS  (grouped quadrant collection cards, horizontal scroll)
 * ===================================================================== */
function QuadrantCard({ col }) {
  const thumbs = (col.thumbs || []).slice(0, 4);
  while (thumbs.length < 4) thumbs.push(null);
  return (
    <div className="shrink-0 w-[150px]">
      <div className="bg-[color:var(--mandi-surface)] rounded-2xl p-2 shadow-sm border border-[color:var(--mandi-line)]">
        <div className="grid grid-cols-2 gap-1.5 relative">
          {thumbs.map((t, i) => (
            <div key={i} className="aspect-square rounded-lg bg-[color:var(--mandi-tile-bg)] overflow-hidden grid place-items-center">
              {t ? <img src={t} alt="" className="w-full h-full object-cover" />
                 : <span className="text-lg opacity-50">🛒</span>}
            </div>
          ))}
          {col.count != null && (
            <span className="absolute bottom-1.5 right-1.5 bg-black/60 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
              +{col.count} more
            </span>
          )}
        </div>
      </div>
      <div className="mt-1.5 text-center text-[12px] font-semibold text-[color:var(--mandi-ink)] leading-tight line-clamp-2">
        {col.title}
      </div>
    </div>
  );
}

function Bestsellers({ title, collections }) {
  if (!collections.length) return null;
  return (
    <section className="py-3">
      <h2 className="px-4 mb-2 text-[16px] font-extrabold text-[color:var(--mandi-ink)]">{title}</h2>
      <div className="flex gap-3 px-4 overflow-x-auto no-scrollbar">
        {collections.map((c) => <QuadrantCard key={c.id} col={c} />)}
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  CATEGORY GRID  (single-image tiles, N columns)
 * ===================================================================== */
function CatGrid({ title, collections, cols }) {
  if (!collections.length) return null;
  return (
    <section className="py-3 bg-[color:var(--mandi-surface)] mt-2">
      <h2 className="px-4 mb-3 text-[16px] font-extrabold text-[color:var(--mandi-ink)]">{title}</h2>
      <div className="px-4 grid gap-x-3 gap-y-4"
           style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
        {collections.map((c) => (
          <button key={c.id} className="flex flex-col items-center gap-1.5">
            <div className="w-full aspect-square rounded-2xl bg-[color:var(--mandi-tile-bg)] overflow-hidden grid place-items-center">
              {c.image ? <img src={c.image} alt="" className="w-full h-full object-cover" />
                       : <span className="text-2xl">{c.emoji || '🧺'}</span>}
            </div>
            <span className="text-[11px] font-semibold text-center leading-tight text-[color:var(--mandi-ink)] line-clamp-2">
              {c.title}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  THEMED HERO BANNER  (festive / cozy)
 * ===================================================================== */
function ThemeHero({ hero }) {
  if (!hero) return null;
  return (
    <section className="px-4 pt-3">
      <div className="relative overflow-hidden rounded-2xl px-5 py-6 text-[color:var(--mandi-hero-ink)]"
           style={{ background: hero.gradient }}>
        <div className="absolute -right-3 -top-3 text-6xl opacity-25 select-none">{hero.emoji}</div>
        <div className="text-[11px] font-bold tracking-[0.18em]" style={{ color: hero.sparkle }}>
          {hero.eyebrow}
        </div>
        <div className="text-[34px] leading-none font-black mt-1" style={{ color: hero.sparkle }}>
          {hero.title}
        </div>
        <div className="text-[13px] mt-2 opacity-95 max-w-[80%]">{hero.subtitle}</div>
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  THEMED SUB-CATEGORY IMAGE CARDS  (festive red / icy blue cards)
 * ===================================================================== */
function SubCardGrid({ title, collections, cols }) {
  if (!collections.length) return null;
  return (
    <section className="px-4 pt-4">
      {title && <h2 className="mb-2 text-[15px] font-extrabold text-[color:var(--mandi-ink)]">{title}</h2>}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
        {collections.map((c) => (
          <button key={c.id}
            className="relative aspect-[4/5] rounded-2xl overflow-hidden text-left"
            style={{ background: 'var(--mandi-tile-bg)' }}>
            {c.image && <img src={c.image} alt="" className="absolute inset-0 w-full h-full object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
            <span className="absolute left-2 right-2 bottom-2 text-white text-[12px] font-bold leading-tight line-clamp-2">
              {c.title}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  PROMO CARD  (e.g. Secret Santa)
 * ===================================================================== */
function PromoCard({ promo }) {
  if (!promo) return null;
  return (
    <section className="px-4 pt-4">
      <div className="flex items-center gap-3 rounded-2xl px-3 py-3 text-white"
           style={{ background: promo.gradient }}>
        <div className="shrink-0 w-12 h-12 grid place-items-center rounded-xl bg-white/15 text-[10px] font-bold text-center whitespace-pre-line">
          {promo.badge}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-extrabold leading-tight">{promo.title}</div>
          <div className="text-[12px] opacity-90 line-clamp-1">{promo.subtitle}</div>
        </div>
        <button className="shrink-0 h-9 px-5 rounded-lg bg-white text-[13px] font-extrabold"
                style={{ color: 'var(--mandi-accent)' }}>
          {promo.cta}
        </button>
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  SUB-CATEGORY PILLS  (filters the themed product rows)
 * ===================================================================== */
function SubCategoryPills({ heading, pills, activeId, onSelect }) {
  if (!pills.length) return null;
  return (
    <section className="pt-4">
      {heading && <h2 className="px-4 mb-2 text-[15px] font-extrabold text-[color:var(--mandi-ink)]">{heading}</h2>}
      <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar">
        {pills.map((p) => {
          const active = p.id === activeId;
          return (
            <button key={p.id} onClick={() => onSelect(p.id)}
              className={'shrink-0 h-9 px-4 rounded-full text-[12.5px] font-semibold border transition ' +
                (active
                  ? 'bg-[color:var(--mandi-pill-active-bg)] text-[color:var(--mandi-pill-active-ink)] border-transparent'
                  : 'bg-[color:var(--mandi-pill-bg)] text-[color:var(--mandi-pill-ink)] border-[color:var(--mandi-line)]')}>
              {p.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  PRODUCT CARD  (image, OFF badge, price + MRP, 2-line name, ADD)
 * ===================================================================== */
function ProductCard({ product, qty, onAdd, onDec, className = 'shrink-0 w-[150px]' }) {
  const off = discountPct(product.price, product.mrp);
  return (
    <div className={className + ' bg-[color:var(--mandi-surface)] rounded-2xl border border-[color:var(--mandi-line)] p-2'}>
      {/* image + overlays */}
      <div className="relative">
        {off > 0 && (
          <div className="absolute left-0 top-1 z-10 text-[10px] font-extrabold text-[color:var(--mandi-badge-ink)] leading-none text-center"
               style={{ background: 'var(--mandi-badge-bg)', padding: '3px 6px 5px',
                        borderRadius: '4px 4px 4px 0', clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%,6px 55%)' }}>
            {off}%<br/>OFF
          </div>
        )}
        <button className="absolute right-1 top-1 z-10 w-6 h-6 grid place-items-center rounded-full bg-white/90 text-[color:var(--mandi-ink-soft)]">
          <I.heart className="w-3.5 h-3.5" />
        </button>
        <div className="aspect-square rounded-xl bg-[color:var(--mandi-surface-alt)] overflow-hidden grid place-items-center">
          {product.image ? <img src={product.image} alt="" className="w-full h-full object-contain p-1" />
                         : <span className="text-3xl">📦</span>}
        </div>
        {/* ADD / stepper overlapping bottom-right of the image */}
        <div className="absolute -bottom-2 right-1 z-10">
          {qty > 0 ? (
            <div className="flex items-center h-8 rounded-lg text-white font-extrabold text-[14px] shadow"
                 style={{ background: 'var(--mandi-accent)' }}>
              <button onClick={onDec} className="w-7 h-full grid place-items-center">–</button>
              <span className="w-5 text-center text-[13px]">{qty}</span>
              <button onClick={onAdd} className="w-7 h-full grid place-items-center">+</button>
            </div>
          ) : (
            <button onClick={onAdd}
              className="h-8 px-5 rounded-lg bg-[color:var(--mandi-add-bg)] text-[color:var(--mandi-add-ink)] border border-[color:var(--mandi-add-border)] text-[14px] font-extrabold shadow-sm">
              ADD
            </button>
          )}
        </div>
      </div>

      {/* meta */}
      <div className="mt-3">
        {product.ribbon && (
          <div className="inline-block text-[10px] font-bold text-[color:var(--mandi-accent)] mb-0.5">{product.ribbon}</div>
        )}
        <div className="flex items-baseline gap-1.5">
          <span className="text-[14px] font-extrabold text-[color:var(--mandi-price)]">{formatPrice(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-[11px] line-through text-[color:var(--mandi-mrp)]">{formatPrice(product.mrp)}</span>
          )}
        </div>
        <div className="text-[12px] font-semibold text-[color:var(--mandi-ink)] leading-snug mt-0.5 line-clamp-2 min-h-[2.4em]">
          {product.name}
        </div>
        {product.unit && (
          <div className="text-[11px] text-[color:var(--mandi-ink-soft)] mt-0.5 line-clamp-1">{product.unit}</div>
        )}
        {product.rating != null && (
          <div className="flex items-center gap-1 mt-1 text-[11px] text-[color:var(--mandi-ink-soft)]">
            <I.star className="w-3 h-3 text-[#2B8A3E]" />
            <span className="font-semibold text-[color:var(--mandi-ink)]">{product.rating}</span>
            {product.ratingCount != null && <span>({product.ratingCount})</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ===================================================================== *
 *  PRODUCT ROWS  (one horizontal row per sub-category, pill-filtered)
 * ===================================================================== */
function ProductRows({ rows, cart, onAdd, onDec }) {
  if (!rows.length) return null;
  return (
    <div className="pt-1">
      {rows.map((row) => (
        <section key={row.id} className="pt-4">
          <div className="px-4 flex items-center justify-between mb-2">
            <h3 className="text-[15px] font-extrabold text-[color:var(--mandi-ink)]">{row.title}</h3>
            <button className="text-[12px] font-bold text-[color:var(--mandi-accent)]">See all ›</button>
          </div>
          <div className="flex gap-3 px-4 pb-1 overflow-x-auto no-scrollbar items-stretch">
            {row.items.map((p) => (
              <ProductCard key={p.id} product={p}
                qty={cart[p.id] || 0}
                onAdd={() => onAdd(p)} onDec={() => onDec(p)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ===================================================================== *
 *  SEARCH RESULTS  (typo-tolerant; shown while the search box has text)
 * ===================================================================== */
function SearchResults({ query, results, cart, onAdd, onDec }) {
  return (
    <section className="pt-3">
      {results.length > 0 && (
        <div className="px-4 pb-2 text-[13px] text-[color:var(--mandi-ink-soft)]">
          Showing <span className="font-bold text-[color:var(--mandi-ink)]">{results.length}</span> result{results.length > 1 ? 's' : ''} for “{query}”
        </div>
      )}
      {results.length > 0 ? (
        <div className="px-4 grid grid-cols-2 gap-3">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} className="w-full"
              qty={cart[p.id] || 0} onAdd={() => onAdd(p)} onDec={() => onDec(p)} />
          ))}
        </div>
      ) : (
        <div className="px-6 py-16 text-center">
          <div className="text-4xl mb-2">🔍</div>
          <div className="text-[15px] font-bold text-[color:var(--mandi-ink)]">No matches for “{query}”</div>
          <div className="text-[13px] text-[color:var(--mandi-ink-soft)] mt-1">Try a different spelling or a shorter word.</div>
        </div>
      )}
    </section>
  );
}

/* ===================================================================== *
 *  THEMED SUB-BANNER  ("Gifts by Type", "Warm inner layers", …)
 * ===================================================================== */
function SubBanner({ section, collections }) {
  if (!collections.length) return null;
  const cols = section.cols || 3;
  return (
    <section className="px-4 pt-4">
      <div className="rounded-2xl p-3" style={{ background: section.gradient }}>
        <div className="text-white px-1 pb-2">
          <div className="text-[15px] font-extrabold">{section.title}</div>
          {section.subtitle && <div className="text-[12px] opacity-90">{section.subtitle}</div>}
        </div>
        <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {collections.map((c) => (
            <button key={c.id} className="rounded-xl bg-white/95 p-2 flex flex-col items-center gap-1">
              <div className="w-full aspect-square rounded-lg bg-[color:var(--mandi-surface-alt)] overflow-hidden grid place-items-center">
                {c.image ? <img src={c.image} alt="" className="w-full h-full object-cover" />
                         : <span className="text-xl">{c.emoji || '🎁'}</span>}
              </div>
              <span className="text-[11px] font-semibold text-center leading-tight text-[color:var(--mandi-ink)] line-clamp-2">
                {c.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ===================================================================== *
 *  BOTTOM NAV  (preserved: Home / Market / Orders / Profile)
 * ===================================================================== */
function BottomNav({ items, activeNav, onNavChange, cartCount }) {
  return (
    <nav className="sticky bottom-0 z-30 bg-[color:var(--mandi-surface)] border-t border-[color:var(--mandi-line)]">
      <div className="flex">
        {items.map((it) => {
          const Icon = NAV_ICONS[it.id] || I.home;
          const active = it.id === activeNav;
          return (
            <button key={it.id} onClick={() => onNavChange(it.id)}
              className="flex-1 py-2 flex flex-col items-center gap-0.5 relative">
              <span className="relative">
                <Icon className={'w-6 h-6 ' + (active ? 'text-[color:var(--mandi-accent)]' : 'text-[color:var(--mandi-ink-soft)]')} />
                {it.id === 'orders' && cartCount > 0 && (
                  <span className="absolute -right-2 -top-1 min-w-[16px] h-4 px-1 grid place-items-center rounded-full bg-[color:var(--mandi-accent)] text-white text-[10px] font-bold">
                    {cartCount}
                  </span>
                )}
              </span>
              <span className={'text-[11px] font-semibold ' + (active ? 'text-[color:var(--mandi-accent)]' : 'text-[color:var(--mandi-ink-soft)]')}>
                {it.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* ===================================================================== *
 *  MAIN DASHBOARD
 * ===================================================================== */
export default function MandiDashboard({
  // data
  products = [],
  collections = [],
  offers = [],
  // category tab (theme driver)
  activeTabId, onTabChange,
  // preserved app controls
  marketplace, onMarketplaceChange,
  marketplaceOptions = [{ id: 'mandi', label: 'Mandi' }, { id: 'food', label: 'Food' }],
  flow, onFlowChange,
  flowOptions = [{ id: 'business', label: 'Business' }, { id: 'consumer', label: 'Consumer' }],
  activeNav, onNavChange,
  navItems = [{ id: 'home', label: 'Home' }, { id: 'market', label: 'Market' }, { id: 'orders', label: 'Orders' }, { id: 'profile', label: 'Profile' }],
  // cart
  cart, onAddToCart, onDecrement,
  // header bits
  location = 'Shamli, Uttar Pradesh',
  onLocationPress = () => {},
  searchValue, onSearchChange,
  searchPlaceholder = 'Search "atta, dal, coke and more"',
  language = 'EN', onLanguagePress = () => {}, onNotificationsPress = () => {},
}) {
  /* ---- controlled-or-internal state (so it runs standalone too) ---- */
  const [tabId, setTabId] = useMaybeControlled(activeTabId, DEFAULT_TAB_ID);
  const setTab = (id) => { onTabChange ? onTabChange(id) : setTabId(id); };

  const [mkt, setMkt] = useMaybeControlled(marketplace, 'mandi');
  const setMarketplace = (id) => { onMarketplaceChange ? onMarketplaceChange(id) : setMkt(id); };

  const [flw, setFlw] = useMaybeControlled(flow, 'business');
  const setFlow = (id) => { onFlowChange ? onFlowChange(id) : setFlw(id); };

  const [nav, setNav] = useMaybeControlled(activeNav, 'home');
  const setNav2 = (id) => { onNavChange ? onNavChange(id) : setNav(id); };

  const [search, setSearch] = useMaybeControlled(searchValue, '');
  const setSearch2 = (v) => { onSearchChange ? onSearchChange(v) : setSearch(v); };

  const [cartState, setCartState] = useMaybeControlled(cart, {});
  const add = (p) => {
    if (onAddToCart) return onAddToCart(p);
    setCartState((c) => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
  };
  const dec = (p) => {
    if (onDecrement) return onDecrement(p);
    setCartState((c) => { const n = (c[p.id] || 0) - 1; const next = { ...c }; if (n <= 0) delete next[p.id]; else next[p.id] = n; return next; });
  };
  const cartCount = Object.values(cartState).reduce((a, b) => a + b, 0);

  /* ---- resolve theme + themed, tab-filtered data ---- */
  const theme = getThemeForTab(tabId);
  const tabProducts = useMemo(() => filterByTab(products, tabId), [products, tabId]);

  // Typo-tolerant search over the whole catalogue (replaces the home layout
  // while the box has text). Swap searchProducts for a backend call if needed.
  const trimmedSearch = (search || '').trim();
  const searching = trimmedSearch.length >= 2;
  const searchResults = useMemo(
    () => (searching ? searchProducts(products, trimmedSearch) : []),
    [products, trimmedSearch, searching]
  );

  // pill state resets per theme
  const firstPillId = theme.pills[0]?.id ?? null;
  const [pillId, setPillId] = useState(firstPillId);
  const pillKey = theme.key + ':' + (firstPillId || 'none');
  const [lastPillKey, setLastPillKey] = useState(pillKey);
  if (pillKey !== lastPillKey) { setLastPillKey(pillKey); setPillId(firstPillId); }
  const activePill = theme.pills.find((p) => p.id === pillId) || theme.pills[0] || null;

  /* ---- render one section descriptor ---- */
  function renderSection(sec, idx) {
    switch (sec.type) {
      case 'offers':
        return <OffersStrip key={idx} offers={offers} />;

      case 'bestsellers':
        return <Bestsellers key={idx} title={sec.title}
                 collections={collectionsFor(collections, { kind: 'bestseller' })} />;

      case 'catGrid':
        return <CatGrid key={idx} title={sec.title} cols={sec.cols || theme.gridCols}
                 collections={collectionsFor(collections, { kind: 'tile', group: sec.group })} />;

      case 'hero':
        return <ThemeHero key={idx} hero={theme.hero} />;

      case 'subCardGrid':
        return <SubCardGrid key={idx} title={sec.title} cols={sec.cols || theme.gridCols}
                 collections={collectionsFor(collections, { kind: 'festive', group: sec.group })} />;

      case 'promo':
        return <PromoCard key={idx} promo={sec.promo} />;

      case 'pills':
        return <SubCategoryPills key={idx}
                 heading={theme.key === 'christmas' ? 'Your Christmas shopping list'
                        : theme.key === 'winter' ? 'Stock up on winter essentials' : null}
                 pills={theme.pills} activeId={pillId} onSelect={setPillId} />;

      case 'productRows': {
        const scoped = filterBySub(tabProducts, activePill?.sub ?? null);
        const rows = groupBySubcategory(scoped, theme.pills);
        return <ProductRows key={idx} rows={rows} cart={cartState} onAdd={add} onDec={dec} />;
      }

      case 'subBanner':
        return <SubBanner key={idx} section={sec}
                 collections={collectionsFor(collections, { kind: 'festive', group: sec.group })} />;

      default:
        return null;
    }
  }

  return (
    <div style={theme.vars}
         className="relative mx-auto w-full max-w-[440px] h-screen flex flex-col overflow-hidden bg-[color:var(--mandi-bg)] text-[color:var(--mandi-ink)]">
      {/* no-scrollbar utility (local, so the file is self-contained) */}
      <style>{`.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{-ms-overflow-style:none;scrollbar-width:none}`}</style>

      {/* Scrolling body: header + flow scroll away, the category tab bar sticks. */}
      <main className="flex-1 overflow-y-auto no-scrollbar">
        <Header
          location={location} onLocationPress={onLocationPress}
          marketplace={mkt} onMarketplaceChange={setMarketplace} marketplaceOptions={marketplaceOptions}
          searchValue={search} onSearchChange={setSearch2} searchPlaceholder={searchPlaceholder}
          language={language} onLanguagePress={onLanguagePress} onNotificationsPress={onNotificationsPress}
        />

        <FlowTabs flow={flw} onFlowChange={setFlow} options={flowOptions} />

        <CategoryTabs tabs={CATEGORY_TABS} activeTabId={tabId} onTabChange={setTab} />

        <div className="pb-6">
          {searching
            ? <SearchResults query={trimmedSearch} results={searchResults}
                cart={cartState} onAdd={add} onDec={dec} />
            : theme.sections.map(renderSection)}
        </div>
      </main>

      {/* Pinned bottom nav (preserved: Home / Market / Orders / Profile) */}
      <BottomNav items={navItems} activeNav={nav} onNavChange={setNav2} cartCount={cartCount} />
    </div>
  );
}
