import type { BundleConfig } from "../../types/bundle";
import type { Totals } from "../../state/selectors";
import { fillTemplate, formatPrice } from "../../lib/format";
import styles from "./TotalsBlock.module.scss";

interface TotalsBlockProps {
  money: Totals;
  ui: BundleConfig["ui"];
  isEmpty: boolean;
}

/** Financing pill, the total (struck compare-at + active), and the savings callout.
 *  Wrapped in aria-live so the recalculated total is announced. */
export function TotalsBlock({ money, ui, isEmpty }: TotalsBlockProps) {
  return (
    <div className={styles.totals} aria-live="polite">
      <div className={styles.totalRow}>
        <img
          src="/products/satisfaction-badge.png"
          alt=""
          width={78}
          height={78}
        />
        <div className={styles.totalText}>
          {!isEmpty && (
            <span className={styles.financing}>
              {fillTemplate(
                ui.financingText,
                money.activeTotal * ui.financingRate,
              )}
            </span>
          )}
          <span className={styles.totalPrices}>
            {money.savings > 0 && (
              <s className={styles.totalCompare}>
                {formatPrice(money.compareTotal)}
              </s>
            )}
            {/* keyed remount replays the pulse animation on each change */}
            <span key={money.activeTotal} className={styles.totalActive}>
              {formatPrice(money.activeTotal)}
            </span>
          </span>
        </div>
      </div>
      {money.savings > 0 && (
        <p className={styles.savings}>
          {fillTemplate(ui.savingsTemplate, money.savings)}
        </p>
      )}
    </div>
  );
}
