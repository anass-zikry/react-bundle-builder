import styles from './GuaranteeBadge.module.scss'

/** Satisfaction-guarantee badge with a seal icon, title, and supporting copy. */
export function GuaranteeBadge({ title, text }: { title: string; text: string }) {
  return (
    <div className={styles.guarantee}>
      <span className={styles.seal}>
        <img src="/products/satisfaction-badge.png" alt="" width={78} height={78} />
      </span>
      <div>
        <p className={styles.title}>{title}</p>
        <p className={styles.text}>{text}</p>
      </div>
    </div>
  )
}
