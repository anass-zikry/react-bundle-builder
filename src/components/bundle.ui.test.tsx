import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import bundleJson from '../data/bundle.json'
import type { BundleConfig } from '../types/bundle'
import { BundleProvider } from '../state/BundleProvider'
import { BundleLayout } from './layout/BundleLayout'

const config = bundleJson as unknown as BundleConfig

function renderApp(cfg: BundleConfig = config) {
  return render(
    <BundleProvider config={cfg}>
      <BundleLayout />
    </BundleProvider>,
  )
}

const getReview = () =>
  screen.getByRole('complementary', { name: /your security system/i })

const getCard = (title: string) =>
  screen.getByRole('heading', { name: title }).closest('article') as HTMLElement

/** Find a review-panel line by product title + (optional) variant label. */
function reviewLine(title: string, variant?: string): HTMLElement {
  const lines = within(getReview()).getAllByRole('listitem')
  const match = lines.find(
    (li) =>
      li.textContent?.includes(title) &&
      (variant ? li.textContent?.includes(variant) : true),
  )
  if (!match) throw new Error(`No review line for ${title} ${variant ?? ''}`)
  return match
}

beforeEach(() => localStorage.clear())
afterEach(() => cleanup())

describe('variant-independent quantities flow to the review panel', () => {
  it('tracks each colour separately and binds the card stepper to the active chip', async () => {
    const user = userEvent.setup()
    renderApp()

    const review = getReview()
    // Seeded: one Cam v4 line (White ×1).
    expect(within(review).getAllByText('Wyze Cam v4')).toHaveLength(1)

    const card = getCard('Wyze Cam v4')
    // Select Black, then add 2 — the card stepper now reflects Black's own count.
    await user.click(within(card).getByRole('button', { name: 'Black' }))
    await user.click(within(card).getByRole('button', { name: /increase wyze cam v4/i }))
    await user.click(within(card).getByRole('button', { name: /increase wyze cam v4/i }))
    expect(within(card).getByText('2')).toBeInTheDocument()

    // Both colours now appear as their own review lines...
    expect(within(review).getAllByText('Wyze Cam v4')).toHaveLength(2)
    expect(within(reviewLine('Wyze Cam v4', 'White')).getByText('1')).toBeInTheDocument()
    expect(within(reviewLine('Wyze Cam v4', 'Black')).getByText('2')).toBeInTheDocument()

    // ...and switching back to White shows White's untouched count (1).
    await user.click(within(card).getByRole('button', { name: 'White' }))
    expect(within(card).getByText('1')).toBeInTheDocument()
  })
})

describe('steppers stay in sync between the card and the review panel', () => {
  it('editing the review line updates the matching card stepper', async () => {
    const user = userEvent.setup()
    renderApp()

    const panCard = getCard('Wyze Cam Pan v3')
    expect(within(panCard).getByText('2')).toBeInTheDocument() // seeded ×2

    // Increment from the REVIEW side; the card must follow (same product+variant key).
    await user.click(
      within(reviewLine('Wyze Cam Pan v3', 'White')).getByRole('button', {
        name: /increase/i,
      }),
    )
    expect(within(panCard).getByText('3')).toBeInTheDocument()
  })
})

describe('required items cannot be changed anywhere', () => {
  it('disables the stepper on the (Required) Sense Hub review line', () => {
    renderApp()
    const hubLine = reviewLine('Wyze Sense Hub')
    expect(within(hubLine).getByRole('button', { name: /increase/i })).toBeDisabled()
    expect(within(hubLine).getByRole('button', { name: /decrease/i })).toBeDisabled()
  })

  it('also disables the stepper on the required product card (consistent behaviour)', () => {
    renderApp()
    const hubCard = screen
      .getByRole('heading', { name: /wyze sense hub/i })
      .closest('article') as HTMLElement
    expect(within(hubCard).getByRole('button', { name: /increase/i })).toBeDisabled()
    expect(within(hubCard).getByRole('button', { name: /decrease/i })).toBeDisabled()
  })
})

describe('empty state', () => {
  it('shows an empty message and disables checkout when nothing is selected', () => {
    renderApp({ ...config, seed: [] })
    expect(screen.getByText(/your system is empty/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /checkout/i })).toBeDisabled()
  })
})

describe('persistence: save → leave → return restores the system', () => {
  it('restores an added variant after a full remount', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp()

    const card = getCard('Wyze Cam v4')
    await user.click(within(card).getByRole('button', { name: 'Black' }))
    await user.click(within(card).getByRole('button', { name: /increase wyze cam v4/i }))
    await user.click(screen.getByRole('button', { name: /save my system for later/i }))

    // Simulate leaving and returning.
    unmount()
    renderApp()

    // The Black line is restored from localStorage (two Cam v4 lines again).
    expect(within(getReview()).getAllByText('Wyze Cam v4')).toHaveLength(2)
    expect(within(reviewLine('Wyze Cam v4', 'Black')).getByText('1')).toBeInTheDocument()
  })
})
