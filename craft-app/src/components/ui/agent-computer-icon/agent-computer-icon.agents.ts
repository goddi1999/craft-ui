import type { DetailPart, ShapeDetail, ShapeRecipe } from './agent-computer-icon.types'

/*
 * The agent set: everyday objects and creatures in the Open Bot Avatar style. Each body is an
 * outline the engine turns into radii, so it morphs like every other shape; the parts that reach
 * out (handles, horns, ears, tails) are details painted in the body's own colour. Paths only use
 * M, Q and Z, so the shape fitting counts them. Units are the recipe's (radius 1, y down).
 */

type Pt = readonly [number, number]

const n = (value: number) => Math.round(value * 1000) / 1000
const turn = (x: number, y: number, degrees: number): Pt => {
  const a = (degrees * Math.PI) / 180
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}

/** A polygon with each corner rounded by `radius`, sampled for a crisp, unsmoothed outline. */
function rounded(points: readonly Pt[], radius = 0.16, steps = 5): Pt[] {
  const out: Pt[] = []
  points.forEach((point, index) => {
    const prev = points[(index - 1 + points.length) % points.length]
    const next = points[(index + 1) % points.length]
    const toward = (to: Pt): Pt => {
      const [dx, dy] = [to[0] - point[0], to[1] - point[1]]
      const length = Math.hypot(dx, dy)
      const cut = Math.min(radius, length / 2) / length
      return [point[0] + dx * cut, point[1] + dy * cut]
    }
    const [a, b] = [toward(prev), toward(next)]
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps
      const u = 1 - t
      out.push([
        u * u * a[0] + 2 * u * t * point[0] + t * t * b[0],
        u * u * a[1] + 2 * u * t * point[1] + t * t * b[1],
      ])
    }
  })
  return out
}

/** `count` points round an ellipse at (cx, cy), from `from`° to `to`° clockwise (0° is right). */
const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, count = 8) =>
  Array.from({ length: count + 1 }, (_, index): Pt => {
    const a = ((from + ((to - from) * index) / count) * Math.PI) / 180
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })

/** Rotates points about the origin. */
const turned = (points: readonly Pt[], degrees: number) =>
  points.map(([x, y]) => turn(x, y, degrees))

/** A pointed oval from (x, y), `length` long towards `degrees`, `width` across. */
const leaf = (x: number, y: number, length: number, width: number, degrees: number) => {
  const [dx, dy] = turn(length, 0, degrees)
  const [nx, ny] = turn(0, width, degrees)
  const [mx, my] = [x + dx / 2, y + dy / 2]
  return `M${n(x)} ${n(y)}Q${n(mx + nx)} ${n(my + ny)} ${n(x + dx)} ${n(y + dy)}Q${n(mx - nx)} ${n(my - ny)} ${n(x)} ${n(y)}Z`
}

/** An ellipse as eight quadratic curves, so the shape fitting counts its reach. */
const blob = (cx: number, cy: number, rx: number, ry: number, degrees = 0) => {
  const step = Math.PI / 4
  const pull = 1 / Math.cos(step / 2)
  const at = (a: number, k = 1): Pt => {
    const [x, y] = turn(Math.cos(a) * rx * k, Math.sin(a) * ry * k, degrees)
    return [cx + x, cy + y]
  }
  let d = `M${n(at(0)[0])} ${n(at(0)[1])}`
  for (let index = 0; index < 8; index += 1) {
    const [qx, qy] = at((index + 0.5) * step, pull)
    const [x, y] = at((index + 1) * step)
    d += `Q${n(qx)} ${n(qy)} ${n(x)} ${n(y)}`
  }
  return d + 'Z'
}

/** A closed shape through the points with straight sides (each side a flat Q). */
const shape = (points: readonly Pt[]) =>
  points
    .map(([x, y], index) => {
      if (index === 0) return `M${n(x)} ${n(y)}`
      const [px, py] = points[index - 1]
      return `Q${n((px + x) / 2)} ${n((py + y) / 2)} ${n(x)} ${n(y)}`
    })
    .join('') + 'Z'

/** A curve from `from` through the pull of `via` to `to`; chain more with `then`. */
const curve = (from: Pt, via: Pt, to: Pt, ...then: Pt[]) => {
  let d = `M${n(from[0])} ${n(from[1])}Q${n(via[0])} ${n(via[1])} ${n(to[0])} ${n(to[1])}`
  for (let index = 0; index + 1 < then.length; index += 2)
    d += `Q${n(then[index][0])} ${n(then[index][1])} ${n(then[index + 1][0])} ${n(then[index + 1][1])}`
  return d
}

const fill = (d: string, layer: DetailPart['layer'] = 'back'): DetailPart => ({
  layer,
  d,
  fill: 'body',
})
const line = (d: string, width: number, layer: DetailPart['layer'] = 'back'): DetailPart => ({
  layer,
  d,
  stroke: 'body',
  width,
})

export const AGENT_SHAPES = {
  egg: { kind: 'hull', from: [0, 0.24, 0.74], to: [0, -0.34, 0.56] },
  ghost: {
    kind: 'points',
    points: [
      ...arc(0, -0.12, 0.78, 0.78, 180, 360, 10),
      [0.8, 0.86],
      [0.54, 0.7],
      [0.28, 0.9],
      [0, 0.72],
      [-0.28, 0.9],
      [-0.54, 0.7],
      [-0.8, 0.86],
    ],
  },
  mug: {
    kind: 'points',
    smooth: false,
    points: rounded([
      [-0.72, -0.7],
      [0.5, -0.7],
      [0.5, 0.82],
      [-0.72, 0.82],
    ]),
  },
  book: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-1, -0.48],
        [-0.5, -0.6],
        [0, -0.44],
        [0.5, -0.6],
        [1, -0.48],
        [1, 0.5],
        [0.5, 0.42],
        [0, 0.6],
        [-0.5, 0.42],
        [-1, 0.5],
      ],
      0.1,
    ),
  },
  // a wide blob with a narrow thumb notch cut in from the left
  palette: {
    kind: 'points',
    points: [...arc(0.04, 0, 0.96, 0.8, 186, 516, 16), [-0.6, 0.08]],
  },
  dumbbell: {
    kind: 'points',
    smooth: false,
    points: rounded([
      [-0.5, -0.4],
      [0.5, -0.4],
      [0.5, 0.4],
      [-0.5, 0.4],
    ]),
  },
  bull: { kind: 'hull', from: [0, -0.05, 0.7], to: [0, 0.32, 0.56] },
  // a rounded top over a flat underside; the grips are details (round ovals)
  gamepad: {
    kind: 'points',
    points: [
      ...arc(0, 0.08, 1, 0.62, 180, 360, 10),
      [0.98, 0.4],
      [0.6, 0.42],
      [0, 0.32],
      [-0.6, 0.42],
      [-0.98, 0.4],
    ],
  },
  star: {
    kind: 'points',
    smooth: false,
    points: rounded(
      Array.from({ length: 10 }, (_, index): Pt => turn(0, index % 2 ? -0.5 : -1.06, index * 36)),
      0.14,
    ),
  },
  cat: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-0.68, 0.8],
        [-0.74, -0.24],
        [-0.64, -0.9],
        [-0.26, -0.52],
        [0.26, -0.52],
        [0.64, -0.9],
        [0.74, -0.24],
        [0.68, 0.8],
      ],
      0.18,
    ),
  },
  bulb: {
    kind: 'points',
    points: [
      ...arc(0, -0.2, 0.72, 0.72, 130, 410, 12),
      [0.32, 0.48],
      [0.3, 0.86],
      [-0.3, 0.86],
      [-0.32, 0.48],
    ],
  },
  brush: {
    kind: 'points',
    points: turned(
      [
        [0, -0.62],
        [0.42, -0.4],
        [0.54, 0.1],
        [0.32, 0.62],
        [0, 0.9],
        [-0.32, 0.62],
        [-0.54, 0.1],
        [-0.42, -0.4],
      ],
      38,
    ),
  },
  sprout: {
    kind: 'points',
    smooth: false,
    points: rounded([
      [-0.74, -0.24],
      [0.74, -0.24],
      [0.56, 0.86],
      [-0.56, 0.86],
    ]),
  },
  can: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-0.58, -0.42],
        [0.5, -0.42],
        [0.56, 0.62],
        [-0.64, 0.62],
      ],
      0.24,
    ),
  },
  magnifier: { kind: 'circles', circles: [[-0.16, -0.18, 0.7]] },
  shield: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-0.84, -0.78],
        [0, -0.66],
        [0.84, -0.78],
        [0.84, 0.12],
        [0.5, 0.64],
        [0, 0.94],
        [-0.5, 0.64],
        [-0.84, 0.12],
      ],
      0.2,
    ),
  },
  chat: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-0.94, -0.66],
        [0.94, -0.66],
        [0.94, 0.42],
        [-0.3, 0.42],
        [-0.66, 0.86],
        [-0.62, 0.42],
        [-0.94, 0.42],
      ],
      0.2,
    ),
  },
  wizard: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-1, 0.72],
        [-0.98, 0.5],
        [-0.46, 0.44],
        [-0.12, -0.56],
        [0.2, -0.98],
        [0.62, -0.92],
        [0.3, -0.66],
        [0.46, 0.44],
        [0.98, 0.5],
        [1, 0.72],
        [0, 0.84],
      ],
      0.12,
    ),
  },
  brain: {
    kind: 'circles',
    circles: [
      [-0.46, -0.18, 0.48],
      [0.46, -0.18, 0.48],
      [0, -0.34, 0.5],
      [-0.52, 0.2, 0.42],
      [0.52, 0.2, 0.42],
      [0, 0.2, 0.52],
    ],
  },
  bunny: { kind: 'circles', circles: [[0, 0.3, 0.68]] },
  camera: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-0.96, -0.44],
        [-0.56, -0.44],
        [-0.5, -0.7],
        [-0.04, -0.7],
        [0.02, -0.44],
        [0.46, -0.44],
        [0.5, -0.6],
        [0.78, -0.6],
        [0.82, -0.44],
        [0.96, -0.44],
        [0.96, 0.72],
        [-0.96, 0.72],
      ],
      0.12,
    ),
  },
  rocket: {
    kind: 'points',
    points: [
      [0, -1],
      [0.34, -0.6],
      [0.42, 0.18],
      [0.82, 0.62],
      [0.84, 0.92],
      [0.36, 0.72],
      [0.12, 0.96],
      [-0.12, 0.96],
      [-0.36, 0.72],
      [-0.84, 0.92],
      [-0.82, 0.62],
      [-0.42, 0.18],
      [-0.34, -0.6],
    ],
  },
  fox: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-0.64, 0.76],
        [-0.72, -0.08],
        [-0.98, -0.82],
        [-0.3, -0.46],
        [0.3, -0.46],
        [0.98, -0.82],
        [0.72, -0.08],
        [0.64, 0.76],
      ],
      0.2,
    ),
  },
  bird: {
    kind: 'points',
    points: [
      [-0.98, 0.18],
      [-0.52, -0.14],
      [-0.22, -0.6],
      [0.3, -0.7],
      [0.64, -0.46],
      [1, -0.32],
      [0.72, -0.12],
      [0.74, 0.26],
      [0.42, 0.66],
      [-0.2, 0.72],
      [-0.6, 0.5],
    ],
  },
  bow: {
    kind: 'points',
    smooth: false,
    points: rounded(
      [
        [-1, -0.66],
        [-0.3, -0.36],
        [0.3, -0.36],
        [1, -0.66],
        [0.86, 0],
        [1, 0.66],
        [0.3, 0.36],
        [-0.3, 0.36],
        [-1, 0.66],
        [-0.86, 0],
      ],
      0.14,
    ),
  },
  bag: {
    kind: 'points',
    points: [
      ...arc(0, 0.1, 0.9, 0.56, 180, 360, 10),
      [0.94, 0.5],
      [0.86, 0.82],
      [-0.86, 0.82],
      [-0.94, 0.5],
    ],
  },
  puppy: { kind: 'hull', from: [0, -0.08, 0.66], to: [0, 0.22, 0.6] },
} as const satisfies Record<string, ShapeRecipe>

export type AgentShape = keyof typeof AGENT_SHAPES | 'cloud'

/** What reaches past each agent's outline, all in the body's colour. */
export const AGENT_DETAILS: Partial<Record<AgentShape, ShapeDetail>> = {
  mug: {
    parts: [
      line(curve([0.42, -0.44], [1.08, -0.46], [0.98, 0.06], [0.9, 0.48], [0.42, 0.46]), 0.2),
    ],
  },
  dumbbell: {
    parts: [
      fill(
        shape(
          rounded(
            [
              [-0.84, -0.62],
              [-0.44, -0.62],
              [-0.44, 0.62],
              [-0.84, 0.62],
            ],
            0.14,
          ),
        ),
      ),
      fill(
        shape(
          rounded(
            [
              [0.44, -0.62],
              [0.84, -0.62],
              [0.84, 0.62],
              [0.44, 0.62],
            ],
            0.14,
          ),
        ),
      ),
      fill(
        shape(
          rounded(
            [
              [-1.04, -0.36],
              [-0.8, -0.36],
              [-0.8, 0.36],
              [-1.04, 0.36],
            ],
            0.1,
          ),
        ),
      ),
      fill(
        shape(
          rounded(
            [
              [0.8, -0.36],
              [1.04, -0.36],
              [1.04, 0.36],
              [0.8, 0.36],
            ],
            0.1,
          ),
        ),
      ),
    ],
  },
  bull: {
    parts: [
      line(curve([-0.4, -0.52], [-0.86, -0.6], [-0.78, -1.02]), 0.2),
      line(curve([0.4, -0.52], [0.86, -0.6], [0.78, -1.02]), 0.2),
      fill(leaf(-0.56, -0.08, 0.5, 0.16, 180)),
      fill(leaf(0.56, -0.08, 0.5, 0.16, 0)),
    ],
  },
  gamepad: {
    parts: [fill(blob(0.66, 0.46, 0.34, 0.36, -20)), fill(blob(-0.66, 0.46, 0.34, 0.36, 20))],
  },
  cat: { parts: [line(curve([0.6, 0.66], [1.16, 0.66], [1.0, 0.08]), 0.16)] },
  bulb: {
    parts: [
      fill(
        shape(
          rounded(
            [
              [-0.24, 0.84],
              [0.24, 0.84],
              [0.16, 1.02],
              [-0.16, 1.02],
            ],
            0.06,
          ),
        ),
      ),
    ],
  },
  brush: { parts: [line(curve([0.3, -0.44], [0.58, -0.78], [0.78, -1.08]), 0.22)] },
  sprout: {
    parts: [
      fill(
        shape(
          rounded(
            [
              [-0.84, -0.42],
              [0.84, -0.42],
              [0.8, -0.18],
              [-0.8, -0.18],
            ],
            0.08,
          ),
        ),
      ),
      fill(leaf(0, -0.44, 0.62, 0.2, -150)),
      fill(leaf(0, -0.44, 0.62, 0.2, -30)),
      line(curve([0, -0.3], [0, -0.42], [0, -0.52]), 0.1),
    ],
  },
  can: {
    parts: [
      line(curve([0.42, -0.06], [0.84, -0.08], [1.1, -0.42]), 0.18),
      line(curve([-0.5, -0.3], [-1.06, -0.32], [-0.6, 0.38]), 0.16),
    ],
  },
  magnifier: { parts: [line(curve([0.36, 0.34], [0.6, 0.58], [0.86, 0.84]), 0.3)] },
  brain: { parts: [line(curve([0.1, 0.6], [0.14, 0.78], [0.04, 0.92]), 0.18)] },
  bunny: {
    parts: [fill(leaf(-0.3, -0.24, 0.86, 0.2, -100)), fill(leaf(0.3, -0.24, 0.86, 0.2, -80))],
  },
  fox: {
    parts: [
      line(curve([0.56, 0.6], [1.16, 0.6], [0.96, -0.02], [1.12, -0.12], [1.1, -0.34]), 0.18),
    ],
  },
  bag: {
    parts: [
      line(curve([-0.4, -0.42], [-0.36, -0.82], [0, -0.82], [0.36, -0.82], [0.4, -0.42]), 0.16),
    ],
  },
  puppy: {
    parts: [fill(leaf(-0.5, -0.46, 0.92, 0.24, 110)), fill(leaf(0.5, -0.46, 0.92, 0.24, 70))],
  },
}

/** The agent set in the studio's order: five a row, cloud (a basic shape) in its place. */
export const AGENT_ORDER = [
  'egg',
  'ghost',
  'mug',
  'book',
  'palette',
  'dumbbell',
  'bull',
  'gamepad',
  'star',
  'cat',
  'bulb',
  'brush',
  'sprout',
  'cloud',
  'can',
  'magnifier',
  'shield',
  'chat',
  'wizard',
  'brain',
  'bunny',
  'camera',
  'rocket',
  'fox',
  'bird',
  'bow',
  'bag',
  'puppy',
] as const satisfies readonly AgentShape[]
