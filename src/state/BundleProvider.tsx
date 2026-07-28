import { useCallback, useMemo, useReducer, type ReactNode } from 'react'
import type { BundleConfig } from '../types/bundle'
import { loadState, saveState } from '../lib/persistence'
import { initStateFromConfig, reconcileState, reducer } from './reducer'
import { BundleContext, type BundleContextValue } from './context'

export function BundleProvider({
  config,
  children,
}: {
  config: BundleConfig
  children: ReactNode
}) {
  // Hydrate from a previously saved system if present (reconciled against the current
  // config so stale product/variant ids can't break the cart), else from the design seed.
  const [state, dispatch] = useReducer(reducer, config, (cfg) => {
    const saved = loadState()
    return saved ? reconcileState(saved, cfg) : initStateFromConfig(cfg)
  })

  const save = useCallback(() => saveState(state), [state])

  const value = useMemo<BundleContextValue>(
    () => ({ config, state, dispatch, save }),
    [config, state, save],
  )

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>
}
