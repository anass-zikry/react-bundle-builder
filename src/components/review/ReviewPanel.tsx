import { useMemo } from 'react'
import { useBundle } from '../../state/context'
import { reviewGroups, totals } from '../../state/selectors'
import { ReviewLine } from './ReviewLine'
import { ShippingRow } from './ShippingRow'
import { GuaranteeBadge } from './GuaranteeBadge'
import { TotalsBlock } from './TotalsBlock'
import { CheckoutActions } from './CheckoutActions'
import styles from './ReviewPanel.module.scss'

/** Right column: the live "Your security system" summary. Composes the line groups and
 *  the shipping / guarantee / totals / actions blocks. */
export function ReviewPanel() {
  const { config, state } = useBundle()

  // Derived values recompute whenever selections change — nothing is stored.
  const groups = useMemo(() => reviewGroups(state, config), [state, config])
  const money = useMemo(() => totals(state, config), [state, config])
  const isEmpty = groups.length === 0
console.log(groups)
  const { shipping, ui } = config

  return (
    <aside className={styles.panel} aria-label="Your security system summary">
      <header className={styles.header}>
        <span className={styles.eyebrow}>Review</span>
        <h2 className={styles.heading}>{ui.heading}</h2>
        <p className={styles.subheading}>{ui.subheading}</p>
      </header>

      {isEmpty ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Your system is empty</p>
          <p className={styles.emptyText}>
            Add cameras, sensors, or a plan to start building your security system.
          </p>
        </div>
      ) : (
        <div className={styles.groups}>
          {groups.map((group) => (
            <div className={styles.group} key={group.category}>
              <span className={styles.groupLabel}>{group.label}</span>
              <ul className={styles.lines}>
                {group.lines.map((line) => (
                  <ReviewLine key={line.key} line={line} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <ShippingRow shipping={shipping} />
      {/* <GuaranteeBadge title={ui.guaranteeTitle} text={ui.guaranteeText} /> */}
      <TotalsBlock money={money} ui={ui} isEmpty={isEmpty} />
      <CheckoutActions isEmpty={isEmpty} />
    </aside>
  )
}
