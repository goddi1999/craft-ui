import type { ComponentProps, ReactNode } from 'react'

import type { ChartColor } from '@/components/ui/chart-card'

/** One goal ring, outermost first. */
export type ActivityRing = {
  id: string
  /** e.g. "Move". */
  label: string
  value: number
  /** Must be above 0; the ring closes at `value === goal` and keeps going past it. */
  goal: number
  /** e.g. "kcal", "min", "h". */
  unit: string
  /** Palette colour. The track is this colour at low opacity. */
  color: ChartColor
}

export type ActivityRingsCardDay = {
  /** Shown under the headline, e.g. "Tuesday, Nov 25". */
  label: string
}

export type ActivityRingsCardProps = Omit<ComponentProps<'section'>, 'title'> & {
  /** Outermost ring first. @default ACTIVITY_RINGS_DEFAULTS (Move, Exercise, Stand) */
  rings?: ActivityRing[]
  /** Card label when no ring is focused. @default 'Activity' */
  title?: string
  /** The day the rings describe, e.g. driven by a `MostActiveDaysCard`. */
  day?: ActivityRingsCardDay
  /** One tile per ring under the rings. @default true */
  showTiles?: boolean
  /** Top-right slot of the header. */
  action?: ReactNode
}
