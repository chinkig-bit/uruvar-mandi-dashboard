# Uruvar Mandi — Theme-Driven Dashboard

A Blinkit-style, theme-driven categorized home screen for **Uruvar Mandi**, built in
**React + Tailwind**. The active category tab drives the theme via CSS variables, so a
tab switch restyles the whole screen with no per-component branching.

Keeps the Uruvar brand identity (green `#216D43` + yellow `#FBC02D`) as the base, with
**Christmas** and **Winter** as deliberate seasonal overrides.

## Files

| File | What it is |
|------|-----------|
| `theme.config.js` | Single source of truth — category tabs, the themes (CSS-var sets), tab→theme mapping, dynamic/fuzzy filtering helpers, price formatting. |
| `MandiDashboard.jsx` | All reusable components (header, tabs, bestsellers, category grids, product cards, pills, search results, bottom nav) + the app shell. |
| `sample-data.js` | **Demo** products / collections / offers so it runs standalone. Replace with your live catalogue. |
| `entry.jsx`, `index.html`, `input.css`, `tailwind.config.js` | Standalone preview harness only. Not needed inside your app. |

## Use inside your app

Business logic is **not** reimplemented — everything stateful is a prop with an internal
fallback, so you wire your existing state and handlers straight in:

```jsx
import MandiDashboard from './MandiDashboard.jsx';

<MandiDashboard
  products={products} collections={collections} offers={offers}
  marketplace={marketplace} onMarketplaceChange={setMarketplace}  // Mandi / Food toggle
  flow={buyerType} onFlowChange={setBuyerType}                    // Buying: Business / Consumer
  cart={cart} onAddToCart={addToCart} onDecrement={removeFromCart}
  activeNav={nav} onNavChange={setNav}
  searchValue={search} onSearchChange={setSearch}
/>
```

Omit any prop and the component manages that piece internally (useful for the preview).

### Data shapes

```js
// product
{ id, name, image?, price, mrp?, unit?, rating?, ratingCount?, ribbon?,
  theme?, category?, tags?, subcategory? }

// collection (bestseller quadrants, category tiles, festive cards)
{ id, title, image?, thumbs?:[img], count?, theme?, group?,
  kind?: 'bestseller' | 'tile' | 'festive' }
```

Filtering is tag-driven with safe fallbacks — any filter that would empty the screen
falls back to the full list, so no empty state can break the UI.

### Search

`searchProducts(products, query)` in `theme.config.js` is typo-tolerant (exact → prefix →
Levenshtein within a length-scaled tolerance). It runs client-side. To move it server-side
later, keep the same signature (returns a ranked product array) and swap the body for a
Postgres `pg_trgm` / OpenSearch / Typesense fuzzy query — the component doesn't change.

## Run the standalone preview

```bash
npm install
npm run build
# then open index.html in a browser
```

> Stack assumption: **React (web) + Tailwind**. If the Mandi app is React Native, the
> styling layer needs porting (CSS variables → a JS theme object, `line-clamp-2` →
> `numberOfLines`). The config/filter/search logic carries over unchanged.
