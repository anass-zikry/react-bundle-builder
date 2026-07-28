import type { KeyboardEvent } from 'react'
import type { Step } from '../../types/bundle'
import { useBundle } from '../../state/context'
import { productsForStep, stepSelectedCount } from '../../state/selectors'
import { Icon, type IconName } from '../common/Icon'
import { ProductCard } from './ProductCard'
import styles from './AccordionStep.module.scss'

export function AccordionStep({ step }: { step: Step }) {
  const { config, state, dispatch } = useBundle()
  const isOpen = state.expandedStep === step.id
  const selectedCount = stepSelectedCount(state, config, step)
  const products = productsForStep(config, step)

  const nextStep = config.steps.find((s) => s.index === step.index + 1)
  const panelId = `step-panel-${step.id}`

  // Roving arrow-key navigation between accordion headers (WAI-ARIA pattern).
  function handleHeaderKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const headers = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-step-header]'),
    )
    const i = headers.indexOf(e.currentTarget)
    const next = e.key === 'ArrowDown' ? i + 1 : i - 1
    headers[(next + headers.length) % headers.length]?.focus()
  }

  return (
    <section className={styles.step} data-open={isOpen}>
      <h2 className={styles.headingWrap}>
        <button
          type="button"
          className={styles.header}
          data-step-header
          onClick={() => dispatch({ type: 'TOGGLE_STEP', stepId: step.id })}
          onKeyDown={handleHeaderKey}
          aria-expanded={isOpen}
          aria-controls={panelId}
        >
          <span className={styles.eyebrow}>Step {step.index} of {config.steps.length}</span>
          <span className={styles.divider} />
          <div className={styles.headerContent}>
          <span className={styles.icon}>
            <img src={`/icons/${step.icon}.svg`} alt="" width={26} height={26} />
          </span>
          <span className={styles.titles}>
            <span className={styles.title}>{step.title}</span>
          </span>
          <span className={styles.indicator}>
            <span className={styles.count} data-accordionOpen={isOpen}>{selectedCount} selected</span>
            <span className={styles.chevron} data-open={isOpen}>
              <img src="/icons/chevron-down.svg" alt="" width={12} height={12} />
            </span>
          </span>
          </div>
        </button>
      </h2>

      {/* Always mounted so height can animate; `inert` keeps collapsed content out of
          tab order and the a11y tree. */}
      <div className={styles.panelWrap} data-open={isOpen} inert={!isOpen}>
        <div className={styles.panelInner}>
          <div className={styles.panel} id={panelId} role="region" aria-label={step.title}>
            <div className={styles.grid}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {nextStep && (
              <div className={styles.nextRow}>
                <button
                  type="button"
                  className={styles.next}
                  onClick={() => dispatch({ type: 'TOGGLE_STEP', stepId: nextStep.id })}
                >
                  Next: {step.nextLabel}
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
