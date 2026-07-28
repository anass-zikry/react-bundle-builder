import type { Variant } from '../../types/bundle'
import styles from './VariantSelector.module.scss'

interface VariantSelectorProps {
  variants: Variant[]
  activeVariantId: string
  onSelect: (variantId: string) => void
}

/** Row of color chips (swatch + label). Selecting one makes it the card's active variant. */
export function VariantSelector({
  variants,
  activeVariantId,
  onSelect,
}: VariantSelectorProps) {
  return (
    <div className={styles.row} role="group" aria-label="Choose a color">
      {variants.map((variant) => (
        <button
          key={variant.id}
          type="button"
          className={styles.chip}
          data-active={variant.id === activeVariantId}
          onClick={() => onSelect(variant.id)}
          aria-pressed={variant.id === activeVariantId}
        >
          <span
            className={styles.swatch}
            style={{ background: variant.swatch }}
            aria-hidden="true"
          />
          <span className={styles.label}>{variant.label}</span>
        </button>
      ))}
    </div>
  )
}
