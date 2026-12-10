import type { ShapeRecipe } from './agent-computer-icon.types'

/* The twelve fruits' outlines. Data only. */

type Pt = readonly [number, number]

const turnPoints = (points: readonly Pt[], degrees: number): Pt[] => {
  const a = (degrees * Math.PI) / 180
  const [cos, sin] = [Math.cos(a), Math.sin(a)]
  return points.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos])
}

/** `count` points round an ellipse, starting at the top. */
const ellipse = (rx: number, ry: number, cy = 0, count = 24): Pt[] =>
  Array.from({ length: count }, (_, index) => {
    const a = (index / count) * Math.PI * 2 - Math.PI / 2
    return [Math.cos(a) * rx, Math.sin(a) * ry + cy]
  })

/** A curved banana: a band round a smile-shaped spine, thick in the middle and tapering. */
const banana = (): Pt[] => {
  const spine = (x: number) => 0.12 - 0.5 * x * x
  const half = (x: number) => 0.06 + 0.34 * Math.sqrt(Math.max(0, 1 - x * x))
  const xs = Array.from({ length: 13 }, (_, index) => -1 + index / 6)
  const top = xs.map((x): Pt => [x * 1.02, spine(x) - half(x)])
  const bottom = [...xs].reverse().map((x): Pt => [x * 1.02, spine(x) + half(x)])
  return turnPoints([...top, ...bottom], -12)
}

/** A watermelon wedge: a rounded tip at the top and a rind arc along the bottom. */
export const MELON_ARC = { cy: -1.3, r: 2.1 } as const
const watermelon = (): Pt[] => {
  const corner = Math.sqrt(MELON_ARC.r ** 2 - 1) + MELON_ARC.cy
  const arc = Array.from({ length: 9 }, (_, index): Pt => {
    const x = 1 - index / 4
    return [x, MELON_ARC.cy + Math.sqrt(MELON_ARC.r ** 2 - x * x)]
  })
  return [[0, -0.92], [0.5, (corner - 0.92) / 2 - 0.2], ...arc, [-0.5, (corner - 0.92) / 2 - 0.2]]
}

export const FRUIT_SHAPES = {
  orange: { kind: 'points', points: ellipse(0.93, 0.9, 0.06) },
  apple: {
    kind: 'points',
    points: [
      [0, -0.62],
      [0.34, -0.86],
      [0.76, -0.72],
      [0.97, -0.24],
      [0.9, 0.34],
      [0.6, 0.84],
      [0.22, 0.96],
      [0, 0.88],
      [-0.22, 0.96],
      [-0.6, 0.84],
      [-0.9, 0.34],
      [-0.97, -0.24],
      [-0.76, -0.72],
      [-0.34, -0.86],
    ],
  },
  lemon: {
    kind: 'points',
    points: turnPoints(
      [
        [1.14, 0],
        [0.96, 0.18],
        [0.72, 0.52],
        [0.24, 0.72],
        [-0.24, 0.72],
        [-0.72, 0.52],
        [-0.96, 0.18],
        [-1.14, 0],
        [-0.96, -0.18],
        [-0.72, -0.52],
        [-0.24, -0.72],
        [0.24, -0.72],
        [0.72, -0.52],
        [0.96, -0.18],
      ],
      -24,
    ),
  },
  strawberry: {
    kind: 'points',
    points: [
      [0, -0.74],
      [0.48, -0.84],
      [0.86, -0.6],
      [0.96, -0.14],
      [0.76, 0.36],
      [0.42, 0.8],
      [0, 1.0],
      [-0.42, 0.8],
      [-0.76, 0.36],
      [-0.96, -0.14],
      [-0.86, -0.6],
      [-0.48, -0.84],
    ],
  },
  cherry: {
    kind: 'circles',
    circles: [
      [-0.43, 0.14, 0.57],
      [0.44, 0.08, 0.6],
    ],
  },
  grapes: {
    kind: 'circles',
    circles: [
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
      [0, -0.12, 0.5],
    ],
  },
  plum: {
    kind: 'points',
    points: [
      [0, -0.78],
      [0.46, -0.9],
      [0.84, -0.6],
      [0.96, -0.08],
      [0.84, 0.48],
      [0.46, 0.88],
      [0, 0.98],
      [-0.46, 0.88],
      [-0.84, 0.48],
      [-0.96, -0.08],
      [-0.84, -0.6],
      [-0.46, -0.9],
    ],
  },
  banana: { kind: 'points', points: banana() },
  watermelon: { kind: 'points', smooth: false, points: watermelon() },
  pineapple: { kind: 'points', points: ellipse(0.78, 0.88, 0.14) },
  avocado: {
    kind: 'points',
    points: [
      [0, -0.98],
      [0.34, -0.9],
      [0.54, -0.56],
      [0.72, -0.08],
      [0.9, 0.38],
      [0.78, 0.8],
      [0.38, 1.0],
      [0, 1.03],
      [-0.38, 1.0],
      [-0.78, 0.8],
      [-0.9, 0.38],
      [-0.72, -0.08],
      [-0.54, -0.56],
      [-0.34, -0.9],
    ],
  },
  // a bean leaning to the right: full at the bottom left, narrowing to the stem at the top right
  mango: {
    kind: 'points',
    points: turnPoints(
      [
        [1.06, -0.08],
        [0.84, 0.36],
        [0.36, 0.66],
        [-0.3, 0.72],
        [-0.82, 0.48],
        [-1.06, 0.04],
        [-0.86, -0.42],
        [-0.36, -0.6],
        [0.3, -0.5],
        [0.82, -0.36],
      ],
      -48,
    ),
  },
} as const satisfies Record<string, ShapeRecipe>
