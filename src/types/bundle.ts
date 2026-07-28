// The data-model contract. `bundle.json` (served by the API) is the single source
// of truth for content AND seed quantities — rendering is fully data-driven.

export type CategoryId = 'cameras' | 'sensors' | 'accessories' | 'plan'

/** A step in the left-hand accordion. */
export interface Step {
  id: string // 'cameras' | 'plan' | 'sensors' | 'protection'
  index: number // 1..4  ->  "STEP X OF 4"
  title: string // "Choose your cameras"
  icon: string // icon key (see components/common/Icon)
  nextLabel?: string // label for the "Next: …" button (omitted on last step)
  productIds: string[] // products rendered when this step is open
}

/** A selectable color/variant. Each variant carries its own quantity. */
export interface Variant {
  id: string // 'white' | 'black' | 'grey'
  label: string // "White"
  swatch: string // CSS color OR a token like var(--color-swatch-white)
}

export interface Product {
  id: string
  category: CategoryId // which review-panel group it belongs to
  title: string
  description?: string
  image: string
  learnMoreUrl?: string
  badge?: string // e.g. "Save 22%"
  price: number // active unit price
  compareAtPrice?: number // struck-through compare-at price
  priceSuffix?: string // "/mo" for the plan
  isFree?: boolean // render "FREE" instead of a number (e.g. Sense Hub)
  required?: boolean // render "(Required)" and lock the stepper
  variants?: Variant[] // omit => single, no-variant product
}

/** Initial quantities that make the app load looking exactly like the design. */
export interface SeededQty {
  productId: string
  variantId?: string // omitted for no-variant products
  qty: number
}

export interface BundleConfig {
  steps: Step[]
  products: Product[]
  seed: SeededQty[]
  shipping: { label: string; price: number; isFree: boolean }
  ui: {
    heading: string
    subheading: string
    guaranteeTitle: string
    guaranteeText: string
    financingText: string // "or as low as {amount} /mo" — {amount} is computed
    // Installment factor: monthly ≈ activeTotal × financingRate. Calibrated so the
    // seeded total ($187.89) yields the design's $19.19, and it scales with the cart.
    financingRate: number
    savingsTemplate: string // "You're saving {amount} on your security bundle!"
  }
}

/** Reserved variant key for products that have no color options. */
export const NO_VARIANT = 'default'
