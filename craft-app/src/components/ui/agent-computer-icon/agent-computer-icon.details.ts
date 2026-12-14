import { AGENT_DETAILS } from './agent-computer-icon.agents'
import { MELON_ARC } from './agent-computer-icon.fruits'
import type { BotShape, DetailPart, Point, ShapeDetail } from './agent-computer-icon.types'

/*
 * What a fruit has beyond its outline: stems and leaves round it, seeds and pores on it, a rind
 * along its edge. Paths are in the shape's recipe units (radius 1, y down), like its outline.
 */

type Spot = readonly [number, number, number]

const n = (value: number) => Math.round(value * 1000) / 1000
const turn = (x: number, y: number, degrees: number): [number, number] => {
  const a = (degrees * Math.PI) / 180
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}

const circle = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`
/** An arc of the circle at (x, y) from `from`° to `to`°, clockwise. */
const arcOf = (x: number, y: number, r: number, from: number, to: number) => {
  const [ax, ay] = turn(r, 0, from)
  const [bx, by] = turn(r, 0, to)
  return `M${n(x + ax)} ${n(y + ay)}A${n(r)} ${n(r)} 0 ${to - from > 180 ? 1 : 0} 1 ${n(x + bx)} ${n(y + by)}`
}
const spots = (list: readonly Spot[]) => list.map(([x, y, r]) => circle(x, y, r)).join('')

/** An ellipse `rx` by `ry`, its long axis turned `degrees`. */
const oval = (x: number, y: number, rx: number, ry: number, degrees = 0) => {
  const [dx, dy] = turn(rx, 0, degrees)
  return `M${n(x - dx)} ${n(y - dy)}a${n(rx)} ${n(ry)} ${n(degrees)} 1 0 ${n(2 * dx)} ${n(2 * dy)}a${n(rx)} ${n(ry)} ${n(degrees)} 1 0 ${n(-2 * dx)} ${n(-2 * dy)}Z`
}

/** A leaf from its base at (x, y), `length` long towards `degrees`, `width` across at its widest. */
const leaf = (x: number, y: number, length: number, width: number, degrees: number) => {
  const [dx, dy] = turn(length, 0, degrees)
  const [nx, ny] = turn(0, width, degrees)
  const [mx, my] = [x + dx / 2, y + dy / 2]
  return `M${n(x)} ${n(y)}Q${n(mx + nx)} ${n(my + ny)} ${n(x + dx)} ${n(y + dy)}Q${n(mx - nx)} ${n(my - ny)} ${n(x)} ${n(y)}Z`
}

/** A curve from `from` to `to`, pulled towards `via`. */
const curve = (from: readonly number[], via: readonly number[], to: readonly number[]) =>
  `M${n(from[0])} ${n(from[1])}Q${n(via[0])} ${n(via[1])} ${n(to[0])} ${n(to[1])}`

const stem = (d: string, layer: DetailPart['layer'] = 'front', width = 0.08): DetailPart => ({
  layer,
  d,
  stroke: 'brown',
  width,
})
const green = (d: string): DetailPart => ({ layer: 'front', d, fill: 'leaf' })
const pores = (list: readonly Spot[], opacity = 0.16): DetailPart => ({
  layer: 'clip',
  d: spots(list),
  fill: 'shade',
  opacity,
})

const ORANGE_PORES: Spot[] = [
  [-0.52, -0.32, 0.02],
  [-0.22, -0.52, 0.018],
  [0.3, -0.46, 0.02],
  [0.6, -0.18, 0.018],
  [-0.7, 0.18, 0.02],
  [0.68, 0.3, 0.02],
  [-0.4, 0.56, 0.018],
  [0.04, 0.72, 0.02],
  [0.42, 0.6, 0.018],
  [-0.12, -0.7, 0.016],
]

const LEMON_PORES: Spot[] = ORANGE_PORES.map(([x, y, r]) => [x * 1.05, y * 0.72, r])

// strawberry seeds: staggered rows, each kept inside that row's width
const STRAWBERRY_SEEDS = [
  [-0.46, 0.82],
  [-0.18, 0.9],
  [0.12, 0.84],
  [0.42, 0.68],
  [0.68, 0.44],
]
  .flatMap(([y, half], row) =>
    Array.from({ length: 9 }, (_, index) => -1.2 + index * 0.3 + (row % 2 ? 0.15 : 0))
      .filter((x) => Math.abs(x) <= half - 0.12)
      .map((x) => oval(x, y, 0.026, 0.045, x * 18)),
  )
  .join('')

const GRAPES: Spot[] = [
  [-0.62, -0.5, 0.3],
  [-0.21, -0.54, 0.3],
  [0.21, -0.54, 0.3],
  [0.62, -0.5, 0.3],
  [-0.42, -0.06, 0.3],
  [0, -0.08, 0.3],
  [0.42, -0.06, 0.3],
  [-0.21, 0.36, 0.3],
  [0.21, 0.36, 0.3],
  [0, 0.76, 0.3],
]

// the pineapple's diamond grid: two sets of diagonals 0.3 apart
const PINEAPPLE_GRID = Array.from({ length: 13 }, (_, index) => -1.8 + index * 0.3)
  .flatMap((c) => [
    `M-1.2 ${n(c + 1.2)}L1.2 ${n(c - 1.2)}`,
    `M-1.2 ${n(c - 1.2)}L1.2 ${n(c + 1.2)}`,
  ])
  .join('')

const BANANA_TILT = -12
const bananaPoint = (x: number, y: number) => turn(x, y, BANANA_TILT)

export const SHAPE_DETAILS: Partial<Record<BotShape, ShapeDetail>> = {
  orange: {
    parts: [
      stem(curve([0, -0.76], [0, -0.9], [0.03, -1.0])),
      green(leaf(0.03, -0.94, 0.42, 0.17, -28)),
      pores(ORANGE_PORES),
    ],
  },
  apple: {
    parts: [
      stem(curve([0, -0.5], [0.01, -0.84], [0.1, -1.08]), 'back'),
      green(leaf(0.07, -0.9, 0.46, 0.19, -22)),
    ],
  },
  lemon: {
    parts: [green(leaf(0.02, -0.7, 0.44, 0.17, -58)), pores(LEMON_PORES, 0.14)],
  },
  strawberry: {
    parts: [
      { layer: 'clip', d: STRAWBERRY_SEEDS, fill: 'amber', opacity: 0.95 },
      {
        layer: 'front',
        d: curve([0, -0.8], [0.02, -1.0], [0.1, -1.12]),
        stroke: 'leaf',
        width: 0.08,
      },
      green(
        [
          [158, 0.52],
          [198, 0.46],
          [242, 0.36],
          [298, 0.36],
          [342, 0.46],
          [22, 0.52],
        ]
          .map(([degrees, length]) => leaf(0, -0.78, length, 0.16, degrees))
          .join(''),
      ),
    ],
  },
  cherry: {
    parts: [
      { layer: 'clip', d: circle(-0.43, 0.14, 0.57), stroke: 'shade', width: 0.04, opacity: 0.28 },
      { layer: 'clip', d: oval(-0.66, -0.14, 0.12, 0.07, -35), fill: 'light', opacity: 0.45 },
      { layer: 'clip', d: oval(0.22, -0.2, 0.12, 0.07, -35), fill: 'light', opacity: 0.45 },
      {
        layer: 'front',
        d: `${curve([-0.43, -0.38], [-0.3, -0.88], [0.12, -1.14])}${curve([0.44, -0.46], [0.34, -0.86], [0.12, -1.14])}`,
        stroke: 'moss',
        width: 0.07,
      },
      green(leaf(0.12, -1.14, 0.42, 0.16, -18)),
    ],
  },
  grapes: {
    parts: [
      // a shadow crescent under each grape, so the bunch reads as separate berries
      {
        layer: 'clip',
        d: GRAPES.map(([x, y, r]) => arcOf(x, y, r - 0.02, 10, 160)).join(''),
        stroke: 'shade',
        width: 0.05,
        opacity: 0.3,
      },
      {
        layer: 'clip',
        d: spots(GRAPES.map(([x, y]) => [x - 0.1, y - 0.12, 0.05])),
        fill: 'light',
        opacity: 0.55,
      },
      stem(curve([0, -0.78], [0.02, -0.98], [0.16, -1.12]), 'front', 0.07),
      green(leaf(0.06, -0.98, 0.44, 0.19, -26)),
    ],
  },
  plum: {
    parts: [
      {
        layer: 'clip',
        d: curve([-0.04, -0.78], [-0.3, 0.02], [-0.1, 0.94]),
        stroke: 'shade',
        width: 0.05,
        opacity: 0.22,
      },
      stem(curve([0, -0.6], [0, -0.9], [0.08, -1.04]), 'back'),
      green(leaf(0.04, -0.92, 0.42, 0.17, -150)),
    ],
  },
  banana: {
    parts: [
      {
        layer: 'clip',
        d: curve(bananaPoint(-0.8, -0.05), bananaPoint(0, 0.59), bananaPoint(0.8, -0.05)),
        stroke: 'shade',
        width: 0.045,
        opacity: 0.2,
      },
      {
        layer: 'front',
        d: curve(bananaPoint(0.94, -0.36), bananaPoint(1.06, -0.46), bananaPoint(1.14, -0.6)),
        stroke: 'moss',
        width: 0.11,
      },
      { layer: 'front', d: circle(...bananaPoint(-1.05, -0.38), 0.06), fill: 'brown' },
    ],
  },
  watermelon: {
    parts: [
      {
        layer: 'clip',
        d: circle(0, MELON_ARC.cy, MELON_ARC.r + 0.02),
        stroke: 'pine',
        width: 0.38,
      },
      {
        layer: 'clip',
        d: circle(0, MELON_ARC.cy, MELON_ARC.r - 0.22),
        stroke: 'cream',
        width: 0.1,
        opacity: 0.9,
      },
      {
        layer: 'clip',
        d: [
          [-0.6, 0.16, 20],
          [-0.28, 0.34, 8],
          [0.28, 0.34, -8],
          [0.6, 0.16, -20],
          [0, 0.4, 0],
        ]
          .map(([x, y, degrees]) => oval(x, y, 0.04, 0.065, degrees))
          .join(''),
        fill: 'ink',
        opacity: 0.85,
      },
    ],
  },
  pineapple: {
    parts: [
      { layer: 'clip', d: PINEAPPLE_GRID, stroke: 'shade', width: 0.035, opacity: 0.24 },
      green(
        [
          [-90, 0.56],
          [-62, 0.48],
          [-118, 0.48],
          [-36, 0.36],
          [-144, 0.36],
        ]
          .map(([degrees, length]) => leaf(0, -0.66, length, 0.13, degrees))
          .join(''),
      ),
    ],
  },
  avocado: {
    rim: { tone: 'pine', width: 0.12 },
    parts: [
      { layer: 'clip', d: circle(0, 0.5, 0.36), stroke: 'shade', width: 0.04, opacity: 0.14 },
      { layer: 'clip', d: circle(0, 0.5, 0.3), fill: 'brown' },
      { layer: 'clip', d: oval(-0.1, 0.4, 0.09, 0.06, -35), fill: 'light', opacity: 0.4 },
    ],
  },
  mango: {
    parts: [
      stem(curve([0.58, -0.72], [0.66, -0.9], [0.6, -1.04]), 'back'),
      green(leaf(0.62, -0.96, 0.44, 0.18, -164)),
    ],
  },
  ...AGENT_DETAILS,
}

/** Points along a shape's stems and leaves, the parts that reach past its outline. */
export function detailPoints(shape: BotShape): Point[] {
  const parts = SHAPE_DETAILS[shape]?.parts ?? []
  return parts
    .filter((part) => part.layer !== 'clip')
    .flatMap((part) => [...part.d.matchAll(/([MQ])([-\d. ]+)/g)])
    .reduce<Point[]>((points, [, command, values]) => {
      const [x, y, toX, toY] = values.trim().split(/\s+/).map(Number)
      if (command === 'M') return [...points, { x, y }]
      // a quadratic's middle, so a leaf's bulge counts but its control point does not
      const from = points[points.length - 1]
      const middle = { x: (from.x + 2 * x + toX) / 4, y: (from.y + 2 * y + toY) / 4 }
      return [...points, middle, { x: toX, y: toY }]
    }, [])
}
