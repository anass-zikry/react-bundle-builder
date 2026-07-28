import type { BundleConfig } from '../types/bundle'
import { parseBundleConfig } from './schema'
import localBundle from '../data/bundle.json'

// Load the bundle config from the bonus API (Vite proxies /api -> :3001).
// If the API isn't running, fall back to the bundled JSON so the app still works
// from a plain `vite` / static build with no backend. Both paths are schema-validated.
export async function fetchBundleConfig(signal?: AbortSignal): Promise<BundleConfig> {
  try {
    const res = await fetch('/api/bundle', { signal })
    if (!res.ok) throw new Error(`API responded ${res.status}`)
    return parseBundleConfig(await res.json())
  } catch (err) {
    if (signal?.aborted) throw err
    console.info('Bundle API unavailable, using bundled JSON fallback.', err)
    return parseBundleConfig(localBundle)
  }
}
