import { INNER, OUTER, RIPPLE } from './context-meter.constants'

/** Kind indices biggest first. Fixed, so Compact shrinks a kind in place instead of
 *  reshuffling the bands. */
export const orderOf = (sizes: readonly number[]) =>
  sizes.map((_, i) => i).sort((a, b) => sizes[b] - sizes[a])

/** Which kind each dot belongs to: running totals, a dot per thousand, null for empty room. */
export function ownersFor(order: number[], sizes: readonly number[], dots: number) {
  const out: (number | null)[] = []
  order.forEach((ci) => {
    for (let j = 0; j < Math.round(sizes[ci]) && out.length < dots; j++) out.push(ci)
  })
  while (out.length < dots) out.push(null)
  return out
}

/**
 * Per dot, how long after the press it swaps: 0 for a dot that does not change, otherwise a
 * delay growing along the changed indices, so the fold reads as a ripple. The first is 1, not
 * 0, since 0 means unchanged.
 */
export function rippleDelays(before: (number | null)[], after: (number | null)[]) {
  const first = before.findIndex((o, i) => o !== after[i])
  const last = before.reduce<number>((l, o, i) => (o !== after[i] ? i : l), first)
  return before.map((o, i) =>
    o !== after[i] ? 1 + Math.round(((i - first) / (last - first || 1)) * RIPPLE) : 0,
  )
}

/** The bar is one rounded shape cut into pieces: round at its two ends, nearly square where
 *  two pieces meet. */
export const corners = (first: boolean, last: boolean) => ({
  borderTopLeftRadius: first ? OUTER : INNER,
  borderBottomLeftRadius: first ? OUTER : INNER,
  borderTopRightRadius: last ? OUTER : INNER,
  borderBottomRightRadius: last ? OUTER : INNER,
})

/** Ink strengths for the Mono tone, in drawing order. */
export function monoSteps(count: number) {
  if (count <= 1) return [100]
  return Array.from({ length: count }, (_, i) => Math.round(100 - (70 * i) / (count - 1)))
}
