import { z } from 'zod'
import type { BundleConfig } from '../types/bundle'

// Runtime schema for the bundle config. This is the trust boundary: data coming from
// the API (or the bundled JSON) is validated here before the app ever renders it, so a
// malformed field or a typo'd category fails loudly instead of rendering wrong.

const categoryId = z.enum(['cameras', 'sensors', 'accessories', 'plan'])

const variant = z.object({
  id: z.string(),
  label: z.string(),
  swatch: z.string(),
})

const product = z.object({
  id: z.string(),
  category: categoryId,
  title: z.string(),
  description: z.string().optional(),
  image: z.string(),
  learnMoreUrl: z.string().optional(),
  badge: z.string().optional(),
  price: z.number(),
  compareAtPrice: z.number().optional(),
  priceSuffix: z.string().optional(),
  isFree: z.boolean().optional(),
  required: z.boolean().optional(),
  variants: z.array(variant).optional(),
})

const step = z.object({
  id: z.string(),
  index: z.number(),
  title: z.string(),
  icon: z.string(),
  nextLabel: z.string().optional(),
  productIds: z.array(z.string()),
})

const seededQty = z.object({
  productId: z.string(),
  variantId: z.string().optional(),
  qty: z.number(),
})

export const bundleConfigSchema = z.object({
  steps: z.array(step),
  products: z.array(product),
  seed: z.array(seededQty),
  shipping: z.object({
    label: z.string(),
    price: z.number(),
    isFree: z.boolean(),
  }),
  ui: z.object({
    heading: z.string(),
    subheading: z.string(),
    guaranteeTitle: z.string(),
    guaranteeText: z.string(),
    financingText: z.string(),
    financingRate: z.number(),
    savingsTemplate: z.string(),
  }),
})

/** Validate unknown data against the schema, returning a typed BundleConfig or throwing. */
export function parseBundleConfig(data: unknown): BundleConfig {
  return bundleConfigSchema.parse(data) as BundleConfig
}
