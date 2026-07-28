import { formatPrice } from '../../lib/format'
import styles from './PriceTag.module.scss'

interface PriceTagProps {
  price: number
  compareAtPrice?: number
  suffix?: string // e.g. "/mo"
  isFree?: boolean
  align?: 'start' | 'end'
  size?: 'sm' | 'md'
}

/** Compare-at (struck) + active price, or "FREE". Used by cards and review lines. */
export function PriceTag({
  price,
  compareAtPrice,
  suffix,
  isFree,
  align = 'end',
  size = 'md',
}: PriceTagProps) {
  const showCompare = compareAtPrice != null && compareAtPrice > price

  return (
    <div
      className={styles.price}
      data-align={align}
      data-size={size}
    >
      {showCompare && (
        <span className={styles.compare}>
          {formatPrice(compareAtPrice)}
          {suffix}
        </span>
      )}
      {isFree ? (
        <span className={styles.free}>FREE</span>
      ) : (
        <span className={styles.active}>
          {formatPrice(price)}
          {suffix}
        </span>
      )}
    </div>
  )
}
