import type { BundleConfig } from '../../types/bundle'
import { formatPrice } from '../../lib/format'
import styles from './ShippingRow.module.scss'

/** Shipping line: label + price, showing a struck price + FREE when the shipping is free. */
export function ShippingRow({ shipping }: { shipping: BundleConfig['shipping'] }) {
  return (
    <div className={styles.shipping}>
      <span className={styles.info}>
      <img src="/products/shipping.png" alt="" width={41} height={41} />
        {shipping.label}
      </span>
      <span className={styles.price}>
        {shipping.isFree ? (
          <>
            <s className={styles.compare}>{formatPrice(shipping.price)}</s>
            <span className={styles.free}>FREE</span>
          </>
        ) : (
          <span className={styles.amount}>{formatPrice(shipping.price)}</span>
        )}
      </span>
    </div>
  )
}
