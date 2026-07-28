import { useEffect, useState } from 'react'
import type { BundleConfig } from './types/bundle'
import { fetchBundleConfig } from './lib/api'
import { BundleProvider } from './state/BundleProvider'
import { BundleLayout } from './components/layout/BundleLayout'
import styles from './App.module.scss'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; config: BundleConfig }

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchBundleConfig(controller.signal)
      .then((config) => setLoad({ status: 'ready', config }))
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoad({ status: 'error', message: String(err) })
      })
    return () => controller.abort()
  }, [])

  if (load.status === 'loading') {
    return (
      <div className={styles.center} role="status">
        <div className={styles.spinner} aria-hidden="true" />
        <p>Loading your bundle…</p>
      </div>
    )
  }

  if (load.status === 'error') {
    return (
      <div className={styles.center} role="alert">
        <p>Couldn’t load the bundle configuration.</p>
        <p className={styles.errorDetail}>{load.message}</p>
      </div>
    )
  }

  return (
    <BundleProvider config={load.config}>
      <BundleLayout />
    </BundleProvider>
  )
}
