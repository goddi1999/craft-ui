import type { ReactNode } from 'react'

/** One line of the read-out above the scrub line, e.g. a sport icon and `6.15km · 5:00m/km`. */
export type ActivityBarsLine = {
  icon?: ReactNode
  text: string
}

/** One day (or any slot) on the chart. */
export type ActivityBarsDatum = {
  /** Shown under the scrub line, e.g. `Mar 13th`. */
  label: string
  /** Stacked activities, bottom first, drawn with a hairline gap between them. Empty is a rest day. */
  values: readonly number[]
  /** Read-out lines above the scrub line. */
  lines?: readonly ActivityBarsLine[]
  /** Tints the bar a pale accent, e.g. a race or a personal best. */
  accent?: boolean
  /** Draws the bar very light, e.g. a planned day that has not happened yet. */
  faded?: boolean
}

/**
 * A dense chart of thin bars with one orange marker. Over the bars the marker is a thin
 * line that scrubs from bar to bar with the day's read-out; off the bars it pulls up through
 * a capsule into a dot that follows the pointer and shows the live time and today's date.
 */
export type ActivityBarsProps = {
  data: readonly ActivityBarsDatum[]
  /** Height of the bar area in px. @default 160 */
  height?: number
  /** Accent for the marker. @default '#e5532b' */
  color?: string
  /** Top / bottom text next to the dot. Defaults to the live clock and today's date. */
  idleLabel?: { top: string; bottom: string }
  /** Accessible name of the chart. @default 'Activity per day' */
  label?: string
  /** Called with the scrubbed index, or null when the marker turns back into the dot. */
  onActiveChange?: (index: number | null) => void
  className?: string
}
