import { useBundle } from '../state/context'
import { activeVariantId, cardStepperValue, productTotalQty } from '../state/selectors'
import type { Product } from '../types/bundle'
import { useQuantityControls } from './useQuantityControls'

/** View-model for a product card: the active variant, its stepper value, whether the
 *  card is selected, and the handlers to change it. Keeps ProductCard presentational. */
export function useProductCard(product: Product) {
  const { state, dispatch } = useBundle()

  const variantId = activeVariantId(state, product) // returns NO_VARIANT when no variants
  const qty = cardStepperValue(state, product)
  const isSelected = productTotalQty(state, product) > 0

  const controls = useQuantityControls(product.id, variantId)
  const selectVariant = (id: string) =>
    dispatch({ type: 'SELECT_VARIANT', productId: product.id, variantId: id })

  return { variantId, qty, isSelected, selectVariant, ...controls }
}
