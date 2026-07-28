# Architecture

A visual map of the Bundle Builder codebase. Diagrams are [Mermaid](https://mermaid.js.org/)
and render on GitHub. For prose, see [`DOCUMENTATION.md`](./DOCUMENTATION.md).

---

## Mind map

```mermaid
mindmap
  root((Bundle Builder))
    UI Components
      Layout
        BundleLayout
      Builder
        AccordionStep
        ProductCard
        VariantSelector
      Review
        ReviewPanel
        ReviewLine
        ShippingRow
        GuaranteeBadge
        TotalsBlock
        CheckoutActions
      Common
        QuantityStepper
        PriceTag
        Badge
        Icon
    State
      BundleProvider
      useBundle context
      reducer pure
      selectors pure
      Hooks
        useProductCard
        useQuantityControls
        useTimedFlag
    Data
      bundle.json
      types contract
      schema zod
      api loader
    Lib
      persistence
      format
    Styling
      tokens CSS vars
      mixins breakpoints
      reset
    Backend
      Express api bundle
    Testing
      unit reducer selectors
      schema validation
      interaction RTL
```

---

## Data flow (one-directional)

```mermaid
flowchart TD
  JSON["bundle.json"] --> SRV["Express: GET /api/bundle"]
  SRV --> API["api.ts (fetch)"]
  JSON -. "fallback (no backend)" .-> API
  API --> VAL["zod: parseBundleConfig()"]
  VAL --> APP["App (loading / error / ready)"]
  APP -->|config| PROV["BundleProvider"]
  LS[("localStorage")] -->|"loadState()"| PROV
  PROV -->|"reconcile() or seed"| CTX["Context: useBundle()"]
  CTX --> CMP["Components (read state)"]
  CMP -->|"dispatch(action)"| RED["reducer (pure)"]
  RED --> ST["new state"]
  ST --> SEL["selectors (pure): reviewGroups / totals / counts"]
  SEL --> CMP
  CMP -->|"save()"| LS
```

**Reading it:** config enters once (API → validated → App). State lives in
`BundleProvider`; components read it via `useBundle()` and never mutate it — they
`dispatch` actions to the **pure reducer**, which produces new state; **pure selectors**
derive everything shown (review lines, "N selected", totals) on each render. "Save my
system for later" writes state to `localStorage`; on return it's read back and
**reconciled** against the current config before hydration.

---

## Layer responsibilities

```mermaid
flowchart LR
  subgraph Data
    D1["bundle.json"]
    D2["types/bundle.ts"]
    D3["lib/schema.ts (zod)"]
  end
  subgraph State
    S1["reducer.ts (pure)"]
    S2["selectors.ts (pure)"]
    S3["BundleProvider + context"]
    S4["hooks/*"]
  end
  subgraph UI
    U1["builder/*"]
    U2["review/*"]
    U3["common/*"]
    U4["layout/*"]
  end
  Data --> State --> UI
  Styling["styles/* (tokens + modules)"] -.-> UI
```

| Layer | Owns | Depends on |
| --- | --- | --- |
| **Data** | The config contract + its runtime validation | — |
| **State** | The reducer, derived selectors, context, hooks | Data |
| **UI** | Presentation only; reads state, dispatches actions | State, Styling |
| **Styling** | Design tokens + scoped SCSS modules | — |
| **Backend** | Serving `bundle.json` at `/api/bundle` | Data |

Dependencies point **down** (UI → State → Data). Nothing in State or Data imports UI.
