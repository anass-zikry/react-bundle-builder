import { Builder } from '../builder/Builder'
import { ReviewPanel } from '../review/ReviewPanel'
import styles from './BundleLayout.module.scss'

/** Two-column shell: builder on the left, sticky review panel on the right.
 *  Collapses to a single stacked column on tablet/phone. */
export function BundleLayout() {
  return (
    <div className={styles.page}>
      <main className={styles.grid}>
        <h2 className={styles.header}>
        Let’s get started!
        </h2>

        <section className={styles.builderCol}>
          <Builder />
        </section>
        <div className={styles.reviewCol}>
          <ReviewPanel />
        </div>
      </main>
    </div>
  )
}
