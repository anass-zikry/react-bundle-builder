import { useQuantityControls } from '../../hooks/useQuantityControls'
import type { ReviewLine as ReviewLineData } from '../../state/selectors'
import { PriceTag } from '../common/PriceTag'
import { QuantityStepper } from '../common/QuantityStepper'
import styles from './ReviewLine.module.scss'

/** One summary line. Its stepper shares the same (product, variant) key as the card,
 *  so editing here updates the card and the totals too. */
export function ReviewLine({ line }: { line: ReviewLineData }) {
  const { product, variant, variantId, qty, lineTotal, lineCompareTotal } = line
  const { increment, decrement } = useQuantityControls(product.id, variantId)
  const hasStepper = line.product.category !== "plan";

  return (
    <li className={styles.line} data-stepper={hasStepper}>
      <img className={styles.thumb} src={product.image} alt="" width={40} height={40} />

      <div className={styles.info}>
        <span className={styles.name}>
          {product.title}
          {product.required && <span className={styles.req}> (Required)</span>}
        </span>
        {variant && <span className={styles.variant}>{variant.label}</span>}
      </div>

      {hasStepper && <QuantityStepper
        size="sm"
        value={qty}
        label={product.title}
        disabled={product.required}
        onIncrement={increment}
        onDecrement={decrement}
        variant="secondary"
      />}

      <PriceTag
        size="sm"
        price={lineTotal}
        compareAtPrice={lineCompareTotal}
        suffix={product.priceSuffix}
        isFree={product.isFree}
      />
    </li>
  )
}
