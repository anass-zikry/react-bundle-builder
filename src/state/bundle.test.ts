import { describe, expect, it } from 'vitest'
import bundleJson from '../data/bundle.json'
import type { BundleConfig } from '../types/bundle'
import {
  initStateFromConfig,
  reconcileState,
  reducer,
  type BundleState,
} from './reducer'
import {
  cardStepperValue,
  reviewGroups,
  stepSelectedCount,
  totals,
} from './selectors'

const config = bundleJson as unknown as BundleConfig
const product = (id: string) => config.products.find((p) => p.id === id)!
const step = (id: string) => config.steps.find((s) => s.id === id)!

function seeded(): BundleState {
  return initStateFromConfig(config)
}

describe('seeded state matches the design', () => {
  it('reproduces the review totals ($238.81 -> $187.89, save $50.92)', () => {
    const t = totals(seeded(), config)
    expect(t.activeTotal).toBeCloseTo(187.89, 2)
    expect(t.compareTotal).toBeCloseTo(238.81, 2)
    expect(t.savings).toBeCloseTo(50.92, 2)
  })

  it('computes the design financing figure ($19.19/mo) from the seeded total', () => {
    const t = totals(seeded(), config)
    expect(t.activeTotal * config.ui.financingRate).toBeCloseTo(19.19, 2)
  })

  it('groups review lines by category in the fixed order', () => {
    const groups = reviewGroups(seeded(), config)
    expect(groups.map((g) => g.category)).toEqual([
      'cameras',
      'sensors',
      'accessories',
      'plan',
    ])
    // Cam v4 (x1) and Cam Pan v3 (x2) are the seeded cameras.
    expect(groups[0].lines.map((l) => l.product.id)).toEqual(['cam-v4', 'cam-pan-v3'])
  })

  it('shows extended (unit x qty) line totals in the review', () => {
    const groups = reviewGroups(seeded(), config)
    const panLine = groups[0].lines.find((l) => l.product.id === 'cam-pan-v3')!
    expect(panLine.qty).toBe(2)
    expect(panLine.lineTotal).toBeCloseTo(47.98, 2) // 23.99 x 2
    expect(panLine.lineCompareTotal).toBeCloseTo(57.98, 2) // 28.99 x 2
  })
})

describe('variant quantities are independent', () => {
  it('keeps each color count separate; the card stepper follows the active chip', () => {
    let state = seeded()
    const camV4 = product('cam-v4') // variants white/grey/black, seeded white x1

    // Add 2 Red-equivalent: use "black" here. Start on white (seeded active).
    state = reducer(state, { type: 'SELECT_VARIANT', productId: 'cam-v4', variantId: 'black' })
    state = reducer(state, { type: 'INCREMENT', productId: 'cam-v4', variantId: 'black' })
    state = reducer(state, { type: 'INCREMENT', productId: 'cam-v4', variantId: 'black' })

    // Card stepper now shows black's count (2)...
    expect(cardStepperValue(state, camV4)).toBe(2)

    // ...switching back to white shows white's untouched count (1, the seed).
    state = reducer(state, { type: 'SELECT_VARIANT', productId: 'cam-v4', variantId: 'white' })
    expect(cardStepperValue(state, camV4)).toBe(1)

    // Both variants appear as their own lines in the review.
    const cameraLines = reviewGroups(state, config)[0].lines
    const whiteLine = cameraLines.find((l) => l.key === 'cam-v4:white')
    const blackLine = cameraLines.find((l) => l.key === 'cam-v4:black')
    expect(whiteLine?.qty).toBe(1)
    expect(blackLine?.qty).toBe(2)
  })
})

describe('quantity clamping and review removal', () => {
  it('never goes below zero and drops the line at zero', () => {
    let state = seeded()
    state = reducer(state, { type: 'SET_QTY', productId: 'cam-v4', variantId: 'white', qty: 0 })
    state = reducer(state, { type: 'DECREMENT', productId: 'cam-v4', variantId: 'white' })
    expect(cardStepperValue(state, product('cam-v4'))).toBe(0)

    const cameraLines = reviewGroups(state, config)[0].lines
    expect(cameraLines.find((l) => l.key === 'cam-v4:white')).toBeUndefined()
  })
})

describe('per-step "N selected" counter', () => {
  it('counts distinct products with any quantity in the step', () => {
    const state = seeded()
    // Cameras step: cam-v4 and cam-pan-v3 are seeded -> 2 selected.
    expect(stepSelectedCount(state, config, step('cameras'))).toBe(2)
    // Sensors step: sense-motion + sense-hub seeded -> 2 selected.
    expect(stepSelectedCount(state, config, step('sensors'))).toBe(2)
  })

  it('counts a product once even when several variants have quantity', () => {
    let state = seeded()
    state = reducer(state, { type: 'INCREMENT', productId: 'cam-v4', variantId: 'black' })
    // cam-v4 still counts once despite white + black both > 0.
    expect(stepSelectedCount(state, config, step('cameras'))).toBe(2)
  })
})

describe('reconcileState drops stale persisted data', () => {
  it('removes unknown products/variants and clamps the active chip', () => {
    const stale: BundleState = {
      selections: {
        'cam-v4': { white: 1, teal: 3 }, // "teal" is not a real cam-v4 variant
        'ghost-product': { default: 5 }, // product no longer exists
      },
      activeVariant: { 'cam-v4': 'teal' }, // invalid active chip
      expandedStep: 'nonexistent-step',
    }
    const reconciled = reconcileState(stale, config)

    expect(reconciled.selections['cam-v4']).toEqual({ white: 1 })
    expect(reconciled.selections['ghost-product']).toBeUndefined()
    expect(reconciled.activeVariant['cam-v4']).toBe('white') // clamped to first variant
    expect(reconciled.expandedStep).toBe(config.steps[0].id) // reset to a real step
  })

  it('preserves a valid persisted state (incl. the all-collapsed state)', () => {
    const valid: BundleState = {
      selections: { 'cam-v4': { black: 2 } },
      activeVariant: { 'cam-v4': 'black' },
      expandedStep: '',
    }
    const reconciled = reconcileState(valid, config)
    expect(reconciled.selections['cam-v4']).toEqual({ black: 2 })
    expect(reconciled.activeVariant['cam-v4']).toBe('black')
    expect(reconciled.expandedStep).toBe('')
  })
})

describe('accordion toggling', () => {
  it('opens a target step and collapses when toggled again', () => {
    let state = seeded()
    expect(state.expandedStep).toBe('cameras')
    state = reducer(state, { type: 'TOGGLE_STEP', stepId: 'plan' })
    expect(state.expandedStep).toBe('plan')
    state = reducer(state, { type: 'TOGGLE_STEP', stepId: 'plan' })
    expect(state.expandedStep).toBe('')
  })
})
