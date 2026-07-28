import { useBundle } from '../../state/context'
import { AccordionStep } from './AccordionStep'
import styles from './Builder.module.scss'

/** Left column: the 4-step accordion that walks the shopper through the build. */
export function Builder() {
  const { config } = useBundle()
  return (
    <div className={styles.builder}>
      {config.steps.map((step) => (
        <AccordionStep key={step.id} step={step} />
      ))}
    </div>
  )
}
