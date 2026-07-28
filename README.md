# Bundle Builder — “Your Security System”

A multi-step **bundle builder** with a live review panel, built as a data-driven React
prototype. The left column is a 4-step accordion for assembling a home-security system;
the right column is a summary that recalculates live as you change selections.

Built with **Vite + React + TypeScript**, **SCSS** (with CSS-custom-property design
tokens), and a tiny **Express** API serving the bundle data. State is managed with
**React Context + `useReducer`** — no state-management library. Colors, spacing, and type
are sampled directly from the Figma for close visual fidelity, and the behaviour is
covered by unit + interaction tests.

📖 **Docs:** [`DOCUMENTATION.md`](./DOCUMENTATION.md) (full technical reference) ·
[`ARCHITECTURE.md`](./ARCHITECTURE.md) (mind map + data-flow diagrams)

---

## Run it

Requires Node 18+.

```bash
npm install
npm run dev
```

`npm run dev` starts **both** the API (`http://localhost:3001`) and the Vite client
(`http://localhost:5173`) together. Open **http://localhost:5173**.

> The client fetches its data from `GET /api/bundle` (Vite proxies `/api` → `:3001`).
> If the API isn’t running, the client automatically falls back to the bundled JSON, so
> a plain `npm run client` (or a static build) still works with no backend.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run client` | Vite dev server only (uses the bundled-JSON fallback) |
| `npm run server` | Express API only |
| `npm test` | Run the tests (reducer/selectors + component interactions) |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint with oxlint |

---

## What’s implemented

- **4-step accordion** — Step 1 (“Choose your cameras”) open on load; single-open
  expand/collapse; each header shows `STEP X OF 4`, an icon, the title, and a right-side
  indicator (an “N selected” count + up-chevron when open, a down-chevron when collapsed).
  The open step ends with a **Next: …** button that advances to the next step.
- **Data-driven product cards** — badge, image, title, description, “Learn More”,
  variant chips, quantity stepper, and compare-at + active pricing. Every element is
  optional per product and rendered from JSON — no per-product markup. A card with any
  quantity > 0 shows its selected state (2px translucent brand-purple border).
- **Variant-level quantities** — each color is tracked independently. The card stepper is
  bound to the **active** chip; selecting a color shows that color’s own count. Every
  variant with qty > 0 appears as its own line in the review panel.
- **Synced steppers** — the card stepper and the review-panel stepper for the same
  (product, variant) edit the same state, so they always agree, and the totals follow.
- **Live review panel** — items grouped under Cameras / Sensors / Accessories / Plan,
  shipping row, satisfaction-guarantee badge, financing line, total (with the pre-discount
  price struck through), and a savings callout — all recomputed from state.
- **Persistence** — **“Save my system for later”** writes the configuration to
  `localStorage`. On reload / return visit it’s restored exactly (including which variant
  chip was active). First visit (no saved data) seeds the exact design state.
- **Checkout** — placeholder confirmation (`Order placed ✓`), as specified.
- **Responsive** — two columns on desktop (sticky review panel); collapses to a single
  stacked column on tablet/phone, coherent down to ~360px.
- **States & accessibility** — hover / active / focus-visible / disabled states; an
  empty-cart state; keyboard-operable accordion with roving arrow-key navigation and
  `aria-expanded` / labelled regions; `aria-live` on the total so it’s announced on change;
  and `prefers-reduced-motion` support.

## Tests

- **Unit tests** (`src/state/bundle.test.ts`) cover the pure reducer + selectors: the seed
  reproduces the design totals exactly ($238.81 → $187.89, save $50.92), variant-independent
  quantities, per-step counts, and clamping.
- **Interaction tests** (`src/components/bundle.ui.test.tsx`, React Testing Library) drive
  the rendered UI: variant independence flowing into the review panel, card ↔ review stepper
  sync, the disabled Required item, the empty state, and save → remount → restore.

Run everything with `npm test`.

---

## Architecture

```
src/
  data/bundle.json         Single source of truth: products, steps, seed quantities, UI copy
  types/bundle.ts          Data-model contract
  state/
    reducer.ts             Pure reducer + seed hydration  (unit-tested)
    selectors.ts           Pure derived values: review groups, per-step counts, totals
    context.ts             Context object + useBundle() hook
    BundleProvider.tsx     Provider: fetch/seed hydration, dispatch, save()
    bundle.test.ts         Reducer/selector unit tests
  lib/
    api.ts                 Fetch /api/bundle (with bundled-JSON fallback)
    persistence.ts         localStorage save/load (versioned key)
    format.ts              Currency formatting
  components/
    layout/                Two-column responsive shell
    builder/               Accordion, ProductCard, VariantSelector
    review/                ReviewPanel, ReviewLine
    common/                QuantityStepper, PriceTag, Badge, Icon  (shared)
  styles/                  _tokens (CSS vars), _mixins, _reset, main.scss
server/index.js            Express API: GET /api/bundle
```

### State model

The whole configuration is one small tree:

```ts
selections:    { [productId]: { [variantId]: qty } }   // no-variant products use "default"
activeVariant: { [productId]: variantId }              // which chip the card stepper edits
expandedStep:  string                                  // open accordion panel
```

Everything shown — review groups, the “N selected” counts, and the money totals — is a
**pure selector** over this tree (memoized in the components), never stored. The reducer
is a pure function, which is why the tricky variant/total logic is straightforward to
unit-test.

**Why no state library?** The tree is tiny and single-sourced, and the only cross-cutting
requirement (card ↔ review sync) falls out of both views dispatching against the same
`(product, variant)` key. Context + `useReducer` covers it with zero dependencies; Zustand
/ Redux would be over-engineering here.

---

## Notable decisions & tradeoffs

- **Pricing model — cards show unit price, the review shows extended (unit × qty) line
  totals.** This is the standard PDP-vs-cart pattern and it’s what makes the design’s
  seeded numbers add up: the seeded review reproduces the design exactly — **total
  $238.81 → $187.89, savings $50.92** (verified in a unit test). Shipping ($5.99 → FREE)
  is shown but intentionally excluded from the bundle total, which is what makes the
  design’s savings figure reconcile.
- **The Figma has one internal inconsistency.** The *Wyze Cam Pan v3* card prints
  `$34.98`, but its review line at qty 2 is `$47.98` — and `2 × $34.98 ≠ $47.98`. I chose
  the **review-consistent** unit price (`$23.99`, compare `$28.99`) so that the whole
  system is arithmetically coherent and the headline totals match the design. The only
  visible consequence is that this one card’s unit price differs from the mock’s printed
  card price.
- **Product images are lightweight SVG placeholders** (in `public/products/`) rather than
  real Wyze photography, to keep the repo self-contained and free of copyrighted assets.
  Because rendering is data-driven, dropping real images into `public/products/` and
  updating the `image` paths in `bundle.json` is all that’s needed to swap them in.
- **Fonts.** The design uses **Gilroy** (titles/body/badges) and **TT Norms Pro**
  (buttons) — both commercial fonts I can’t redistribute. I self-host **Figtree** (an
  OFL-licensed geometric sans that closely matches both) via `@fontsource-variable/figtree`,
  so there’s no runtime CDN fetch and the clean clone works offline. It’s a single token
  (`--font-sans`) if you have a Gilroy/TT-Norms licence and want to swap it in.
- **Design tokens sampled from Figma.** Colors and metrics are taken from the file’s
  inspect panel, not eyeballed — brand `#4E2FD2`, selected-card border `#4E2FD2` @ 70%,
  struck price `#D8392B`, panel surface `#EDF4FF`, title `#1F1F1F`, 10px card radius — all
  centralised as CSS custom properties in `styles/_tokens.scss`.
- **The backend is deliberately minimal** — it reads the same `bundle.json` the client
  would otherwise import and serves it at `/api/bundle`. It satisfies the optional
  “serve the JSON from an API” bonus without adding real complexity.
- **Financing line** (“or as low as $19.19/mo”) is static copy from the config, matching
  the mock, rather than a computed installment.

## What I’d do next with more time

- Licence and swap in the real Gilroy / TT Norms Pro faces for exact type.
- A subtle expand/collapse height animation on the accordion (respecting reduced-motion).
- Real product photography in place of the SVG placeholders.
- Optional autosave-on-change (the persistence layer already supports it; it’s currently
  wired only to the explicit “Save my system for later” link, per the brief).
