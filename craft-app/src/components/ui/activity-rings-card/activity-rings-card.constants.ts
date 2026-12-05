import type { ChartColor } from '@/components/ui/chart-card'

import type { ActivityRing } from './activity-rings-card.types'

// Apple's move / exercise / stand semantics on the shared chart palette.
export const ACTIVITY_RING_COLORS = {
  move: 'red',
  exercise: 'lime',
  stand: 'mint',
} as const satisfies Record<string, ChartColor>

export const ACTIVITY_RINGS_DEFAULTS: ActivityRing[] = [
  {
    id: 'move',
    label: 'Move',
    value: 420,
    goal: 500,
    unit: 'kcal',
    color: ACTIVITY_RING_COLORS.move,
  },
  {
    id: 'exercise',
    label: 'Exercise',
    value: 24,
    goal: 30,
    unit: 'min',
    color: ACTIVITY_RING_COLORS.exercise,
  },
  { id: 'stand', label: 'Stand', value: 9, goal: 12, unit: 'h', color: ACTIVITY_RING_COLORS.stand },
]

// strong ease-out: the draw lands quickly instead of crawling into place
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// first draw, ring after ring from the outside in; later changes (another day) are quicker
export const RING_DRAW = 0.9
export const RING_STAGGER = 0.08
export const RING_UPDATE = 0.5

// geometry in viewBox units
export const RING_BOX = 200
export const RING_PAD = 2
export const RING_GAP = 4

// faint track behind each ring, and how far the others fade while one is focused
export const TRACK_OPACITY = 0.18
export const DIMMED_OPACITY = 0.35
