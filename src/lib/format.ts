/** Currency formatting shared by cards, review lines, and totals. */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

/** Interpolate a "{amount}" placeholder in a template string with a formatted price. */
export function fillTemplate(template: string, amount: number): string {
  return template.replace('{amount}', formatPrice(amount))
}
