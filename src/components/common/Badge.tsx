import styles from './Badge.module.scss'

/** Discount pill, e.g. "Save 22%". */
export function Badge({ label }: { label: string }) {
  return <span className={styles.badge}>{label}</span>
}
