import type { AgentCurve, AgentPoint } from '@/components/ui/agent-studio'

import { HOP_HEIGHT, HOPS } from './buddy-journey.constants'
import type {
  BuddyTraveler,
  Card,
  JourneyPlace,
  JourneyQueue,
  Leg,
  TravelStyle,
} from './buddy-journey.types'

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

// the first and the last part of an edge, where a head steps down from a card and up again
const STEP_DOWN = 0.35

function bezier(a: number, b: number, c: number, d: number, u: number) {
  const v = 1 - u
  return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d
}

/** Where along the curve this x is; the curves run left to right, so halving finds it. */
function curveAtX([a, b, c, d]: AgentCurve, x: number) {
  let low = 0
  let high = 1
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2
    if (bezier(a.x, b.x, c.x, d.x, middle) < x) low = middle
    else high = middle
  }
  return (low + high) / 2
}

/** The middle of a card's top edge: where a head stands. */
export const standOn = (card: Card): AgentPoint => ({ x: card.x + card.width / 2, y: card.y })

/** How far the way across the edge itself is done, 0 to 1. */
export function edgeProgress({ from, to, curve }: Leg, t: number) {
  if (!curve) return 0
  const x = lerp(standOn(from).x, standOn(to).x, t)
  if (x <= curve[0].x) return 0
  return x >= curve[3].x ? 1 : curveAtX(curve, x)
}

/** Along the top of the first card, down the edge, and up onto the next card. */
export function pointOnLeg(leg: Leg, t: number): AgentPoint {
  const { from, to, curve } = leg
  const start = standOn(from)
  const end = standOn(to)
  const x = lerp(start.x, end.x, t)
  // without an edge, or with a card dragged back past the other, the straight way is left
  if (!curve || curve[3].x <= curve[0].x) return { x, y: lerp(start.y, end.y, t) }
  if (x <= curve[0].x) return { x, y: start.y }
  if (x >= curve[3].x) return { x, y: end.y }

  const [a, b, c, d] = curve
  const y = bezier(a.y, b.y, c.y, d.y, curveAtX(curve, x))
  const across = (x - a.x) / (d.x - a.x)
  const leaving = 1 - smooth(clamp01(across / STEP_DOWN))
  const arriving = smooth(clamp01((across - 1 + STEP_DOWN) / STEP_DOWN))
  return { x, y: y + (start.y - a.y) * leaving + (end.y - d.y) * arriving }
}

/** Lean, hop, stretch or roll of the head itself, at `t` of a leg. */
export function headPose(style: TravelStyle, t: number) {
  const swell = Math.sin(Math.PI * t)
  switch (style) {
    case 'hop': {
      const height = Math.abs(Math.sin(Math.PI * HOPS * t))
      // flat where it touches down, but not while it stands
      const squash = 1 - 0.14 * (1 - height) ** 3 * Math.min(1, swell * 4)
      return `translateY(${-HOP_HEIGHT * height}px) scale(${1 / squash}, ${squash})`
    }
    case 'dash': {
      const stretch = 1 + 0.16 * swell
      return `rotate(${12 * swell}deg) scale(${stretch}, ${1 / stretch})`
    }
    case 'roll':
      return `rotate(${720 * t}deg)`
    default:
      return `rotate(${9 * swell}deg)`
  }
}

/** Splits a position such as 2.4 into the third leg and 0.4 of it. */
export function splitPosition(position: number, legs: number) {
  const leg = Math.min(Math.floor(position), legs - 1)
  return { leg, t: position - leg }
}

/** Where a buddy stands or is going, and the card it has just left. */
function stops({ steps }: BuddyTraveler, { step, phase }: JourneyPlace) {
  if (phase === 'hidden') return { at: undefined, left: undefined }
  return phase === 'move'
    ? { at: steps[step + 1]?.nodeId, left: steps[step]?.nodeId }
    : { at: steps[step]?.nodeId, left: undefined }
}

/**
 * Buddies on the same card queue up: whoever came first stands in front, on the right, and leaves
 * first, so nobody has to pass through anybody. The last to arrive does the talking.
 */
export function queueOf(
  id: string,
  travelers: BuddyTraveler[],
  placeOf: (id: string) => JourneyPlace,
): JourneyQueue {
  const all = travelers.map((traveler) => {
    const place = placeOf(traveler.id)
    return { id: traveler.id, place, ...stops(traveler, place) }
  })
  const node = all.find((buddy) => buddy.id === id)?.at
  // whoever is leaving keeps the place in front until gone, so the others do not run into it
  const leaving = all.filter(
    (buddy) => buddy.id !== id && node !== undefined && buddy.left === node,
  )
  const queue = [
    ...all
      .filter((buddy) => node !== undefined && buddy.at === node)
      .sort((a, b) => b.place.arrival - a.place.arrival),
    ...leaving,
  ]
  const origin = all.find((buddy) => buddy.id === id)?.left
  const speaker = queue.find((buddy) => buddy.place.phase === 'rest')
  return {
    slot: Math.max(
      0,
      queue.findIndex((buddy) => buddy.id === id),
    ),
    size: Math.max(1, queue.length),
    speaks: speaker?.id === id,
    leavesOthers: origin !== undefined && all.some((buddy) => buddy.at === origin),
  }
}
