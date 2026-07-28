import type { Product } from '../../types/bundle'
import { useProductCard } from '../../hooks/useProductCard'
import { Badge } from '../common/Badge'
import { PriceTag } from '../common/PriceTag'
import { QuantityStepper } from '../common/QuantityStepper'
import { VariantSelector } from './VariantSelector'
import styles from './ProductCard.module.scss'

export function ProductCard({ product }: { product: Product }) {
  const { variantId, qty, isSelected, selectVariant, increment, decrement } =
    useProductCard(product)

  return (
    <article className={styles.card} data-selected={isSelected}>
      {product.badge && (
        <div className={styles.badge}>
          <Badge label={product.badge} />
        </div>
      )}

      <div className={styles.media}>
        <img src={product.image} alt={product.title} width={92} height={92} />
      </div>

      <div className={styles.body}>
        <div className={styles.heading}>
          <h3 className={styles.title}>
            {product.title}
            {product.required && <span className={styles.req}> (Required)</span>}
          </h3>
          {product.description && (
            <p className={styles.desc}>{product.description}</p>
          )}
          {product.learnMoreUrl && (
            <a
              className={styles.learnMore}
              href={product.learnMoreUrl}
              onClick={(e) => e.preventDefault()}
            >
              Learn More
            </a>
          )}
        </div>

        {product.variants?.length ? (
          <VariantSelector
            variants={product.variants}
            activeVariantId={variantId}
            onSelect={selectVariant}
          />
        ) : null}

        <div className={styles.footer}>
          <QuantityStepper
            value={qty}
            label={product.title}
            disabled={product.required}
            onIncrement={increment}
            onDecrement={decrement}
          />
          <PriceTag
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            suffix={product.priceSuffix}
            isFree={product.isFree}
          />
        </div>
      </div>
    </article>
  )
}
