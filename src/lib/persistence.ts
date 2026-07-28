import type { BundleState } from '../state/reducer'

// Client-side persistence for "Save my system for later".
// Versioned key so a future shape change can't crash on stale data.
const STORAGE_KEY = 'bundle-builder:v1'

export function saveState(state: BundleState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    // Storage can throw (private mode / quota); saving is best-effort.
    console.warn('Could not save system:', err)
  }
}

export function loadState(): BundleState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    // Minimal shape validation before trusting persisted data.
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.selections &&
      parsed.activeVariant &&
      typeof parsed.expandedStep === 'string'
    ) {
      return parsed as BundleState
    }
    return null
  } catch (err) {
    console.warn('Could not load saved system:', err)
    return null
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* no-op */
  }
}
