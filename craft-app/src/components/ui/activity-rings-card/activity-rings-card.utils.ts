import { RING_BOX, RING_GAP, RING_PAD } from './activity-rings-card.constants'
import type { ActivityRing } from './activity-rings-card.types'

/** Share of the goal, 1 = closed. Past 1 the ring keeps going. */
export const ringProgress = (ring: ActivityRing) => Math.max(0, ring.value / ring.goal)

export const ringPercent = (ring: ActivityRing) => Math.round(ringProgress(ring) * 100)

/** Stroke width for `count` rings: thick for a few, thinner so four still fit. */
export const ringStroke = (count: number) => (count <= 3 ? 22 : 18)

/** Radius of ring `index`, 0 the outermost. */
export const ringRadius = (index: number, stroke: number) =>
  RING_BOX / 2 - RING_PAD - stroke / 2 - index * (stroke + RING_GAP)

/** Average completion across rings, each capped at 100% so one overachiever doesn't hide the rest. */
export const averagePercent = (rings: ActivityRing[]) =>
  rings.length === 0
    ? 0
    : (rings.reduce((sum, ring) => sum + Math.min(1, ringProgress(ring)), 0) / rings.length) * 100

export const describeRing = (ring: ActivityRing) =>
  `${ring.label}: ${ring.value.toLocaleString()} of ${ring.goal.toLocaleString()} ${ring.unit}, ${ringPercent(ring)}%`
