import type { BundleConfig } from '../types/bundle'
import { NO_VARIANT } from '../types/bundle'

// selections[productId][variantId] = qty. No-variant products use the NO_VARIANT key.
export type Selections = Record<string, Record<string, number>>

export interface BundleState {
  selections: Selections
  activeVariant: Record<string, string> // productId -> currently-selected chip
  expandedStep: string // step id of the open accordion panel
}

export type Action =
  | { type: 'SET_QTY'; productId: string; variantId: string; qty: number }
  | { type: 'INCREMENT'; productId: string; variantId: string }
  | { type: 'DECREMENT'; productId: string; variantId: string }
  | { type: 'SELECT_VARIANT'; productId: string; variantId: string }
  | { type: 'TOGGLE_STEP'; stepId: string }
  | { type: 'HYDRATE'; state: BundleState }

/** Immutably write a quantity for one (product, variant), clamped at 0. */
function writeQty(
  selections: Selections,
  productId: string,
  variantId: string,
  qty: number,
): Selections {
  const next = Math.max(0, qty)
  return {
    ...selections,
    [productId]: { ...selections[productId], [variantId]: next },
  }
}

export function reducer(state: BundleState, action: Action): BundleState {
  switch (action.type) {
    case 'SET_QTY':
      return {
        ...state,
        selections: writeQty(
          state.selections,
          action.productId,
          action.variantId,
          action.qty,
        ),
      }

    case 'INCREMENT':
      return {
        ...state,
        selections: writeQty(
          state.selections,
          action.productId,
          action.variantId,
          (state.selections[action.productId]?.[action.variantId] ?? 0) + 1,
        ),
      }

    case 'DECREMENT':
      return {
        ...state,
        selections: writeQty(
          state.selections,
          action.productId,
          action.variantId,
          (state.selections[action.productId]?.[action.variantId] ?? 0) - 1,
        ),
      }

    case 'SELECT_VARIANT':
      // Selecting a chip only changes which variant is active — quantities are untouched,
      // so each color keeps its own independent count.
      return {
        ...state,
        activeVariant: { ...state.activeVariant, [action.productId]: action.variantId },
      }

    case 'TOGGLE_STEP':
      // Single-open accordion: clicking the open step collapses it, otherwise open the target.
      return {
        ...state,
        expandedStep: state.expandedStep === action.stepId ? '' : action.stepId,
      }

    case 'HYDRATE':
      return action.state

    default:
      return state
  }
}

/** Build the seeded initial state from the config so the app loads like the design. */
export function initStateFromConfig(config: BundleConfig): BundleState {
  const selections: Selections = {}
  const activeVariant: Record<string, string> = {}

  // Default the active chip to each product's first variant.
  for (const product of config.products) {
    if (product.variants?.length) {
      activeVariant[product.id] = product.variants[0].id
    }
  }

  // Apply seeded quantities; a seeded variant also becomes that product's active chip.
  for (const s of config.seed) {
    const variantId = s.variantId ?? NO_VARIANT
    selections[s.productId] = { ...selections[s.productId], [variantId]: s.qty }
    if (s.variantId) activeVariant[s.productId] = s.variantId
  }

  return {
    selections,
    activeVariant,
    expandedStep: config.steps[0]?.id ?? '',
  }
}

/** Reconcile a persisted state against the current config: drop selections for products
 *  / variants that no longer exist, clamp each active chip to a valid variant, and reset
 *  an unknown expanded step. Keeps restored carts safe when the data has changed. */
export function reconcileState(saved: BundleState, config: BundleConfig): BundleState {
  const byId = new Map(config.products.map((p) => [p.id, p]))

  const selections: Selections = {}
  for (const [productId, byVariant] of Object.entries(saved.selections)) {
    const product = byId.get(productId)
    if (!product) continue
    const validIds = product.variants?.length
      ? new Set(product.variants.map((v) => v.id))
      : new Set([NO_VARIANT])
    for (const [variantId, qty] of Object.entries(byVariant)) {
      if (qty > 0 && validIds.has(variantId)) {
        selections[productId] = { ...selections[productId], [variantId]: qty }
      }
    }
  }

  const activeVariant: Record<string, string> = {}
  for (const product of config.products) {
    if (!product.variants?.length) continue
    const savedActive = saved.activeVariant[product.id]
    activeVariant[product.id] = product.variants.some((v) => v.id === savedActive)
      ? savedActive
      : product.variants[0].id
  }

  // '' is a valid "all collapsed" state; otherwise the step must still exist.
  const expandedStep =
    saved.expandedStep === '' ||
    config.steps.some((s) => s.id === saved.expandedStep)
      ? saved.expandedStep
      : (config.steps[0]?.id ?? '')

  return { selections, activeVariant, expandedStep }
}
