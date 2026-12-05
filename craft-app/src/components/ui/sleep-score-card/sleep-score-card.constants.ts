import type { ChartColor } from '@/components/ui/chart-card'

/** Segment colours in order, before falling back to the series colours. */
export const SLEEP_COLORS: readonly ChartColor[] = ['lavender', 'pink', 'blue']

/** The ring, in SVG units. */
export const SLEEP_RING = { box: 200, radius: 78, stroke: 16, gap: 7 } as const

export const SLEEP_CIRCUMFERENCE = 2 * Math.PI * SLEEP_RING.radius

/** Strong ease-out for the draw and the focus fades. */
export const SLEEP_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'

/** Segment draw on mount and on week change. */
export const SLEEP_DRAW_MS = 900

/** Lowest percent for each word, best first. */
export const SLEEP_RATINGS = [
  { min: 85, label: 'Excellent' },
  { min: 70, label: 'Good' },
  { min: 50, label: 'Fair' },
  { min: 0, label: 'Poor' },
] as const
