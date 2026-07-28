import { Icon } from './Icon'
import styles from './QuantityStepper.module.scss'

interface QuantityStepperProps {
  value: number
  onIncrement: () => void
  onDecrement: () => void
  disabled?: boolean // e.g. a "Required" item that can't be changed
  min?: number
  size?: 'sm' | 'md'
  label?: string // accessible label, e.g. product name
  variant?: 'primary' | 'secondary'
}

/** Shared − [n] + control. Used on product cards AND review lines, which is what keeps
 *  the two views in sync — both dispatch against the same (product, variant) key. */
export function QuantityStepper({
  value,
  onIncrement,
  onDecrement,
  disabled = false,
  min = 0,
  size = 'md',
  label,
  variant = 'primary',
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > min

  return (
    <div className={styles.stepper} data-size={size} data-disabled={disabled}>
      <button
        type="button"
        className={styles.btn}
        onClick={onDecrement}
        disabled={!canDecrement}
        aria-label={label ? `Decrease ${label}` : 'Decrease quantity'}
        data-variant={variant}
      >
        <Icon name="minus" size={size === 'sm' ? 14 : 16} />
      </button>
      <span className={styles.value} aria-live="polite">
        {/* keyed inner span replays the pop animation on each change while the outer
            live region persists (so screen readers still announce the new value) */}
        <span key={value} className={styles.valueInner}>
          {value}
        </span>
      </span>
      <button
        type="button"
        className={styles.btn}
        onClick={onIncrement}
        disabled={disabled}
        aria-label={label ? `Increase ${label}` : 'Increase quantity'}
        data-variant={variant}
      >
        <Icon name="plus" size={size === 'sm' ? 14 : 16} />
      </button>
    </div>
  )
}
