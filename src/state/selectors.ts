import type { BundleConfig, CategoryId, Product, Step, Variant } from '../types/bundle'
import { NO_VARIANT } from '../types/bundle'
import type { BundleState } from './reducer'

// Config is immutable at runtime, so the product-by-id index is built once per config
// and cached (keyed by the config object) rather than rebuilt on every selector call.
const productIndexCache = new WeakMap<BundleConfig, Map<string, Product>>()

// Fixed display order + labels for the review-panel groups (differs from step order:
// Plan is step 2 but shown last in the summary, per the design).
export const REVIEW_GROUP_ORDER: { category: CategoryId; label: string }[] = [
  { category: 'cameras', label: 'Cameras' },
  { category: 'sensors', label: 'Sensors' },
  { category: 'accessories', label: 'Accessories' },
  { category: 'plan', label: 'Plan' },
]

export interface ReviewLine {
  key: string // stable `${productId}:${variantId}`
  product: Product
  variant?: Variant
  variantId: string
  qty: number
  lineTotal: number // product.price * qty  (extended price shown in the summary)
  lineCompareTotal: number // (compareAt ?? price) * qty
}

export interface ReviewGroup {
  category: CategoryId
  label: string
  lines: ReviewLine[]
}

export interface Totals {
  activeTotal: number
  compareTotal: number
  savings: number
}

/** Index products by id for O(1) lookup (memoized per config). */
export function indexProducts(config: BundleConfig): Map<string, Product> {
  let index = productIndexCache.get(config)
  if (!index) {
    index = new Map(config.products.map((p) => [p.id, p]))
    productIndexCache.set(config, index)
  }
  return index
}

/** The products rendered inside a step, in the step's declared order. */
export function productsForStep(config: BundleConfig, step: Step): Product[] {
  const byId = indexProducts(config)
  return step.productIds
    .map((id) => byId.get(id))
    .filter((p): p is Product => Boolean(p))
}

/** The variant currently bound to a product's card stepper. */
export function activeVariantId(state: BundleState, product: Product): string {
  if (!product.variants?.length) return NO_VARIANT
  return state.activeVariant[product.id] ?? product.variants[0].id
}

/** Quantity of a specific (product, variant). */
export function qtyOf(state: BundleState, productId: string, variantId: string): number {
  return state.selections[productId]?.[variantId] ?? 0
}

/** Value shown in a product card's stepper: the count of the active variant. */
export function cardStepperValue(state: BundleState, product: Product): number {
  return qtyOf(state, product.id, activeVariantId(state, product))
}

/** Total quantity of a product across all its variants. */
export function productTotalQty(state: BundleState, product: Product): number {
  const byVariant = state.selections[product.id]
  if (!byVariant) return 0
  return Object.values(byVariant).reduce((sum, q) => sum + q, 0)
}

/** "N selected": distinct products in a step with at least one unit chosen. */
export function stepSelectedCount(
  state: BundleState,
  config: BundleConfig,
  step: Step,
): number {
  const byId = indexProducts(config)
  return step.productIds.reduce((count, id) => {
    const product = byId.get(id)
    return product && productTotalQty(state, product) > 0 ? count + 1 : count
  }, 0)
}

/** Every (product, variant) with qty > 0, grouped by category in review order. */
export function reviewGroups(state: BundleState, config: BundleConfig): ReviewGroup[] {
  const lines: ReviewLine[] = []

  for (const product of config.products) {
    const byVariant = state.selections[product.id]
    if (!byVariant) continue
    for (const [variantId, qty] of Object.entries(byVariant)) {
      if (qty <= 0) continue
      const variant = product.variants?.find((v) => v.id === variantId)
      lines.push({
        key: `${product.id}:${variantId}`,
        product,
        variant,
        variantId,
        qty,
        lineTotal: product.price * qty,
        lineCompareTotal: (product.compareAtPrice ?? product.price) * qty,
      })
    }
  }

  return REVIEW_GROUP_ORDER.map(({ category, label }) => ({
    category,
    label,
    lines: lines.filter((l) => l.product.category === category),
  })).filter((group) => group.lines.length > 0)
}

/** Money totals. Shipping is intentionally excluded from the bundle total (it's shown
 *  as a separate FREE row and is not part of the design's struck-through / savings math). */
export function totals(state: BundleState, config: BundleConfig): Totals {
  const byId = indexProducts(config)
  let activeTotal = 0
  let compareTotal = 0

  for (const [productId, byVariant] of Object.entries(state.selections)) {
    const product = byId.get(productId)
    if (!product) continue
    for (const qty of Object.values(byVariant)) {
      if (qty <= 0) continue
      activeTotal += product.price * qty
      compareTotal += (product.compareAtPrice ?? product.price) * qty
    }
  }

  return { activeTotal, compareTotal, savings: compareTotal - activeTotal }
}
