import { createContext, useContext, type Dispatch } from 'react'
import type { BundleConfig } from '../types/bundle'
import type { Action, BundleState } from './reducer'

export interface BundleContextValue {
  config: BundleConfig
  state: BundleState
  dispatch: Dispatch<Action>
  /** Persist the current system to localStorage (the "Save my system for later" action). */
  save: () => void
}

export const BundleContext = createContext<BundleContextValue | null>(null)

export function useBundle(): BundleContextValue {
  const ctx = useContext(BundleContext)
  if (!ctx) throw new Error('useBundle must be used within a BundleProvider')
  return ctx
}
