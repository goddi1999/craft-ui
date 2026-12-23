import { WIFI_LINE, WIFI_RING } from '../wifi-connect.constants'
import type { Point } from '../wifi-connect.types'
import { arcLength, cubicAt, mix, onCircle, round } from '../wifi-connect.utils'

const CLIMB_STEPS = 48
const RING_STEPS = 5
const FRAME = 1 / 30

/**
 * The one path the line runs on: straight down from the battery, a turn at the
 * bottom, up the right side and then more than once around the ring. The line
 * is a dash on this path, so its two ends are two distances along it.
 */
function buildTrack() {
  const { x, top, bottom, turn } = WIFI_LINE
  const { radius, join, head } = WIFI_RING

  const climbFrom: Point = { x: x + turn * 2, y: bottom }
  const [leave, arrive] = WIFI_LINE.climb.map(([px, py]) => ({ x: px, y: py }))
  const climbTo = onCircle(radius, -join)

  const lengths = [0]
  let last = climbFrom
  for (let step = 1; step <= CLIMB_STEPS; step++) {
    const point = cubicAt(climbFrom, leave, arrive, climbTo, step / CLIMB_STEPS)
    lengths.push(lengths[step - 1] + Math.hypot(point.x - last.x, point.y - last.y))
    last = point
  }

  const turnAt = bottom - top
  const climbAt = turnAt + Math.PI * turn
  const ringAt = climbAt + lengths[CLIMB_STEPS]

  const sweep = (head - join) / RING_STEPS
  const arcs = Array.from({ length: RING_STEPS }, (_, step) => {
    const point = onCircle(radius, -(join + sweep * (step + 1)))
    return `A ${radius} ${radius} 0 0 0 ${round(point.x)} ${round(point.y)}`
  })

  return {
    d: [
      `M ${x} ${top} L ${x} ${bottom}`,
      `A ${turn} ${turn} 0 0 0 ${climbFrom.x} ${bottom}`,
      `C ${leave.x} ${leave.y} ${arrive.x} ${arrive.y} ${round(climbTo.x)} ${round(climbTo.y)}`,
      ...arcs,
    ].join(' '),
    length: ringAt + arcLength(radius, head - join),
    /** A distance on the straight part, measured from its top. */
    down: (distance: number) => distance,
    /** A share of the turn at the bottom. */
    turn: (share: number) => turnAt + Math.PI * turn * share,
    /** A share of the way up the right side. */
    climb: (share: number) => {
      const at = share * CLIMB_STEPS
      const step = Math.min(CLIMB_STEPS - 1, Math.floor(at))
      return climbAt + mix(lengths[step], lengths[step + 1], at - step)
    },
    /** A place on the ring, in degrees counter-clockwise from the right. */
    ring: (degrees: number) => ringAt + arcLength(radius, degrees - join),
  }
}

export const WIFI_TRACK = buildTrack()

const { down, turn, climb, ring } = WIFI_TRACK

/** Where the two ends of the line are on the ring, one entry per frame of the reference. */
const RING_FROM = 0.97
const RING_TAILS = [
  58,
  81,
  101,
  122,
  142,
  157,
  170,
  181,
  195,
  209,
  226,
  239,
  252,
  272,
  296,
  313,
  323,
  328,
  WIFI_RING.tail,
]
const RING_HEADS = [
  104,
  126,
  148,
  168,
  187,
  204,
  226,
  254,
  292,
  334,
  380,
  415,
  448,
  482,
  510,
  536,
  553,
  564,
  WIFI_RING.head,
]

/** [seconds, tail, head]. The line waits, drops, whips through the turn and climbs onto the ring. */
const LINE_KEYS: [number, number, number][] = [
  [0.4, down(0), down(WIFI_LINE.rest)],
  [0.63, down(0), down(WIFI_LINE.rest)],
  [0.67, down(22), down(92)],
  [0.7, down(50), down(120)],
  [0.73, down(95), turn(0.45)],
  [0.77, turn(0.05), turn(0.97)],
  [0.8, turn(1), climb(0.26)],
  [0.83, climb(0.2), climb(0.5)],
  [0.87, climb(0.46), climb(0.77)],
  [0.9, climb(0.62), climb(0.93)],
  [0.93, climb(0.8), ring(78)],
  ...RING_TAILS.map((tail, frame): [number, number, number] => [
    RING_FROM + frame * FRAME,
    ring(tail),
    ring(RING_HEADS[frame]),
  ]),
]

/** The two ends of the line at a time, as distances along the track. */
export function lineAt(now: number) {
  const next = LINE_KEYS.findIndex(([at]) => at > now)
  if (next === 0) return { tail: LINE_KEYS[0][1], head: LINE_KEYS[0][2] }

  const [, lastTail, lastHead] = LINE_KEYS[LINE_KEYS.length - 1]
  if (next === -1) return { tail: lastTail, head: lastHead }

  const [fromAt, fromTail, fromHead] = LINE_KEYS[next - 1]
  const [toAt, toTail, toHead] = LINE_KEYS[next]
  const share = (now - fromAt) / (toAt - fromAt)

  return { tail: mix(fromTail, toTail, share), head: mix(fromHead, toHead, share) }
}
