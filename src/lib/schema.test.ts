import { describe, expect, it } from 'vitest'
import bundleJson from '../data/bundle.json'
import { parseBundleConfig } from './schema'

describe('parseBundleConfig', () => {
  it('accepts the real bundle.json', () => {
    expect(() => parseBundleConfig(bundleJson)).not.toThrow()
  })

  it('rejects a bad category (the trust boundary catches typo\'d data)', () => {
    const bad = structuredClone(bundleJson) as Record<string, unknown>
    ;(bad.products as { category: string }[])[0].category = 'gadgets'
    expect(() => parseBundleConfig(bad)).toThrow()
  })

  it('rejects a missing required field', () => {
    const bad = structuredClone(bundleJson) as Record<string, unknown>
    delete (bad.products as { price?: number }[])[0].price
    expect(() => parseBundleConfig(bad)).toThrow()
  })
})
