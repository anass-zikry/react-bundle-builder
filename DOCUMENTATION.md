# Bundle Builder — Documentation

Full technical documentation for the Bundle Builder app. For a quick start and the
high-level decisions, see [`README.md`](./README.md). For a visual map of the codebase,
see [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## 1. What it is

A multi-step **bundle builder** for a home-security system. The left column is a 4-step
accordion that walks the shopper through choosing cameras, a plan, sensors, and extra
protection; the right column is a **live review panel** ("Your security system") that
recalculates as selections change.

The whole app is **data-driven** from a single JSON document — there is no per-product
markup. The behaviour that matters (variant-level quantities, synced steppers, live
totals, persistence) is implemented in a small, pure, well-tested core.

---

## 2. Features

- 4-step **accordion** (Step 1 open on load), single-open, with smooth height animation.
- **Data-driven product cards**: optional discount badge, image, title, description,
  "Learn More", variant chips, quantity stepper, and compare-at + active pricing.
- **Variant-level quantities**: each colour is tracked independently; the card stepper is
  bound to the active chip; every variant with qty > 0 is its own review line.
- **Synced steppers** on cards and review lines (same state key → always agree).
- **Live review panel**: grouped line items, shipping, guarantee, financing, total (with
  struck compare-at), savings — all recomputed from state.
- **Persistence**: "Save my system for later" writes to `localStorage`; restored on return.
- **Responsive** two-column → single-column layout, down to ~360px.
- **Accessible**: keyboard accordion, `aria-live` total, focus-visible, reduced-motion.
- **Bonus backend**: a tiny Express API serves the config at `/api/bundle`.

---

## 3. Tech stack

| Concern | Choice |
| --- | --- |
| Build / dev server | Vite |
| UI | React + TypeScript |
| State | React Context + `useReducer` (no state library) |
| Styling | SCSS Modules + CSS custom-property design tokens |
| Data validation | zod (runtime schema at the data boundary) |
| Backend (bonus) | Express (`GET /api/bundle`) |
| Tests | Vitest + React Testing Library |
| Lint | oxlint |
| Font | Figtree (self-hosted via `@fontsource-variable/figtree`) |

---

## 4. Getting started

```bash
npm install
npm run dev      # starts the API (:3001) and the client (:5173) together
```

Open **http://localhost:5173**.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Client + API together (via `concurrently`) |
| `npm run client` | Vite dev server only (uses the bundled-JSON fallback) |
| `npm run server` | Express API only |
| `npm test` | Run all tests |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint with oxlint |

> The client fetches `/api/bundle` (Vite proxies `/api` → `:3001`). If the API isn't
> running it falls back to the bundled JSON, so `npm run client` and a static build work
> with no backend.

---

## 5. Project structure

```
src/
  data/bundle.json          Single source of truth: products, steps, seed, UI copy
  types/bundle.ts           Hand-written data-model contract (TypeScript types)
  lib/
    schema.ts               zod schema — validates config at the trust boundary
    api.ts                  fetch /api/bundle (validated) + bundled-JSON fallback
    persistence.ts          localStorage save/load (versioned key)
    format.ts               currency formatting + template interpolation
  state/
    reducer.ts              Pure reducer, seed hydration, persisted-state reconciliation
    selectors.ts            Pure derived values: review groups, per-step counts, totals
    context.ts              Context object + useBundle() hook
    BundleProvider.tsx      Provider: hydrate (seed/localStorage), dispatch, save()
  hooks/
    useProductCard.ts       Card view-model (active variant, qty, selected, handlers)
    useQuantityControls.ts  Shared increment/decrement/setQty for a (product, variant)
    useTimedFlag.ts         Boolean that auto-resets — the "saved ✓" toast
  components/
    layout/BundleLayout     Two-column responsive shell
    builder/                Builder, AccordionStep, ProductCard, VariantSelector
    review/                 ReviewPanel + ShippingRow, GuaranteeBadge, TotalsBlock,
                            CheckoutActions, ReviewLine
    common/                 QuantityStepper, PriceTag, Badge, Icon  (shared primitives)
  styles/                   _tokens (CSS vars), _mixins, _reset, main.scss
  App.tsx                   Fetches config; loading / error / ready states
server/index.js             Express API serving bundle.json
```

---

## 6. Architecture at a glance

Layered, with a one-directional data flow:

```
bundle.json ──(Express /api/bundle)──▶ api.ts ──(zod validate)──▶ App
                                                                    │ config
                                                                    ▼
                        localStorage ◀──save()── BundleProvider ──▶ Context (useBundle)
                                          hydrate: seed OR              │
                                          reconcile(saved, config)      ▼
                                                              components read state,
                                                              dispatch actions
                                                                    │
                                                                    ▼
                                        reducer (pure) ──▶ new state ──▶ selectors ──▶ render
```

- **Components never mutate state directly** — they `dispatch` actions.
- **The reducer is pure** and unit-tested.
- **Everything shown is derived** by pure selectors (review groups, counts, totals),
  memoized in the components — nothing derived is stored.

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for a mind map and data-flow diagram.

---

## 7. Data model

`bundle.json` is the single source of truth. Types live in `types/bundle.ts`; the runtime
schema (zod) in `lib/schema.ts` mirrors them and is the enforcement point.

```ts
type CategoryId = 'cameras' | 'sensors' | 'accessories' | 'plan'

interface Product {
  id: string
  category: CategoryId       // which review group it belongs to
  title: string
  description?: string
  image: string
  learnMoreUrl?: string
  badge?: string             // "Save 22%"
  price: number              // active UNIT price
  compareAtPrice?: number    // struck-through unit price
  priceSuffix?: string       // "/mo" for the plan
  isFree?: boolean           // render "FREE"
  required?: boolean         // render "(Required)", lock the stepper
  variants?: Variant[]       // omit => single, no-variant product
}

interface Step { id; index; title; icon; nextLabel?; productIds: string[] }
interface Variant { id; label; swatch }
interface SeededQty { productId; variantId?; qty }

interface BundleConfig {
  steps: Step[]
  products: Product[]
  seed: SeededQty[]          // initial quantities → loads exactly like the design
  shipping: { label; price; isFree }
  ui: { heading; subheading; guaranteeTitle; guaranteeText;
        financingText; financingRate; savingsTemplate }
}
```

**Seeding.** `seed` makes the app load looking exactly like the design (Cam v4 ×1,
Cam Pan v3 ×2, sensors, accessory, plan pre-populated) — this is required by the brief,
not incidental.

---

## 8. State management

### State shape

```ts
interface BundleState {
  selections: Record<string, Record<string, number>> // productId → variantId → qty
  activeVariant: Record<string, string>              // productId → selected chip
  expandedStep: string                               // open accordion panel ('' = none)
}
```

No-variant products use the reserved key `NO_VARIANT` (`'default'`).

### Actions

`SET_QTY`, `INCREMENT`, `DECREMENT`, `SELECT_VARIANT`, `TOGGLE_STEP`, `HYDRATE`. The
reducer (`state/reducer.ts`) is a pure function; quantities clamp at 0; `SELECT_VARIANT`
only changes the active chip (never a count), which is what keeps colours independent.

### Selectors (`state/selectors.ts`)

Pure functions over `(state, config)`:

- `reviewGroups` — every `(product, variant)` with qty > 0, grouped by category in the
  fixed order Cameras / Sensors / Accessories / Plan.
- `stepSelectedCount` — distinct products in a step with any qty > 0 (the "N selected").
- `cardStepperValue` / `activeVariantId` — the value bound to a card's stepper.
- `totals` — `{ activeTotal, compareTotal, savings }`.
- `indexProducts` — product-by-id map, memoized per config (WeakMap).

### Hydration, persistence, reconciliation

- **First load:** `initStateFromConfig(config)` applies the seed.
- **Return visit:** `loadState()` reads `localStorage`; the result is passed through
  `reconcileState(saved, config)`, which drops selections for products/variants that no
  longer exist, clamps each active chip to a valid variant, and resets an unknown expanded
  step. This keeps restored carts safe when the data changes.
- **Save:** the "Save my system for later" link calls `save()` → `saveState(state)` under
  a versioned key (`bundle-builder:v1`).

---

## 9. The variant-quantity model (the crux)

- Each `(productId, variantId)` has an **independent** count.
- The **card stepper** reads/writes `selections[productId][activeVariant[productId]]`.
- Selecting a chip changes only `activeVariant` — counts are untouched. So: add 2 Red,
  select Blue → the stepper reads 0 (Blue's count), and the 2 Red remain.
- The **review panel** renders every variant with qty > 0 as its own line, so the 2 Red
  still show even while the card is on Blue.
- Card stepper and review-line stepper dispatch against the **same key**, so the two views
  and the totals update together.

This is verified end-to-end in `components/bundle.ui.test.tsx`.

---

## 10. Pricing & totals

- **Cards show the unit price**; **review lines show the extended (unit × qty) line
  total** — the standard PDP-vs-cart pattern.
- `compareTotal = Σ (compareAtPrice ?? price) × qty`, `activeTotal = Σ price × qty`,
  `savings = compareTotal − activeTotal`. **Shipping is excluded** from these (shown as a
  separate FREE row) — that's what reconciles the design's numbers.
- Seeded totals reproduce the design exactly: **$238.81 → $187.89, save $50.92** (asserted
  in a unit test).
- **Financing** is computed as `activeTotal × ui.financingRate`, calibrated so the seed
  shows the design's **$19.19/mo** while still scaling with the cart.

> Design-inherited quirk: the total sums the plan's `$9.99/mo` in with one-time hardware
> prices (that's how the mock's `$187.89` is composed). Kept for fidelity; noted here.

---

## 11. Validation (the trust boundary)

`lib/schema.ts` defines a zod schema mirroring `BundleConfig`. `fetchBundleConfig`
validates **both** the API response and the bundled-JSON fallback through
`parseBundleConfig`, so malformed data or a typo'd `category` fails loudly instead of
rendering wrong. Covered by `lib/schema.test.ts`.

---

## 12. Styling system

- **Design tokens** are CSS custom properties in `styles/_tokens.scss` (colors sampled
  from the Figma: brand `#4E2FD2`, selected border `#4E2FD2` @ 70%, struck `#D8392B`,
  surface `#EDF4FF`, radii, spacing, type scale). Components reference `var(--…)` only —
  no hardcoded hex/spacing.
- **SCSS Modules** per component (`*.module.scss`), scoped locally.
- **Breakpoints** live in one `media()` mixin (`_mixins.scss`); responsive behaviour is
  pure CSS (no JS breakpoint logic).
- **Motion**: transform/opacity micro-interactions (accordion height, stepper pop, card
  hover, total pulse). All disabled under a global `prefers-reduced-motion` rule.

---

## 13. Backend (bonus)

`server/index.js` is a minimal Express app exposing `GET /api/bundle`, which returns the
same `bundle.json` the client would otherwise import. Vite proxies `/api` → `:3001` in
dev, so client code is host-agnostic (`fetch('/api/bundle')`). It satisfies the optional
"serve the JSON from an API" bonus without adding real complexity.

---

## 14. Testing

- **Unit** (`state/bundle.test.ts`): seed totals, variant independence, per-step counts,
  clamping, and `reconcileState`.
- **Schema** (`lib/schema.test.ts`): valid config passes; bad category / missing field
  throw.
- **Interaction** (`components/bundle.ui.test.tsx`, RTL): variant independence through the
  UI, card ↔ review stepper sync, disabled Required item (card and line), empty state, and
  save → remount → restore.

Run all with `npm test`.

---

## 15. Extending the app

Because rendering is data-driven, most changes are data-only:

- **Add a product:** add an object to `products` in `bundle.json` and reference its `id`
  in a step's `productIds`. Add its image to `public/products/`.
- **Add a variant:** add to that product's `variants` array.
- **Seed it into the cart:** add a `seed` entry.
- **Add a category:** extend `CategoryId` (in `types/bundle.ts` **and** the `categoryId`
  enum in `lib/schema.ts`) and add it to `REVIEW_GROUP_ORDER` in `selectors.ts`.
- **Add a step:** add to `steps` with the next `index`; assign an `icon` from the set in
  `components/common/Icon.tsx`.

---

## 16. Decisions & tradeoffs

See the **Notable decisions & tradeoffs** section of [`README.md`](./README.md) for the
pricing model, the Figma inconsistency on Cam Pan v3, the font substitution (Gilroy /
TT Norms Pro → Figtree), and the no-state-library rationale.
