import { useMemo } from 'react'
import { useBundle } from '../state/context'

/** Stable increment/decrement/setQty handlers for one (product, variant) key.
 *  Shared by the product card and the review-panel line so both edit the same state. */
export function useQuantityControls(productId: string, variantId: string) {
  const { dispatch } = useBundle()
  return useMemo(
    () => ({
      increment: () => dispatch({ type: 'INCREMENT', productId, variantId }),
      decrement: () => dispatch({ type: 'DECREMENT', productId, variantId }),
      setQty: (qty: number) => dispatch({ type: 'SET_QTY', productId, variantId, qty }),
    }),
    [dispatch, productId, variantId],
  )
}
