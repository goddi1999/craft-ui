import * as THREE from 'three'

import { shellGeometry, shellGrid, type ShellSide, surfaceOf } from './body'
import {
  BACK_SEAMS,
  creaseAt,
  DOOR,
  DPAD,
  FACE,
  FACE_BUTTONS,
  GUIDE,
  LETTERS,
  MENU,
  PANEL_REACH,
  type Point,
  SIGNS,
  STICK,
  STICKS,
  TRIGGER,
} from './dimensions'
import type { XboxPartId } from './parts-list'
import {
  band,
  circle,
  cord,
  loft,
  loop,
  mirrored,
  pill,
  plate,
  rounded,
  smooth,
  surfaceLines,
  turned,
  withGrid,
} from './shapes'

export type Finish =
  | 'shell'
  | 'collar'
  | 'plastic'
  | 'gloss'
  | 'rubber'
  | 'dark'
  | 'glyph'
  | 'silver'
  | 'light'
  | 'halo'
  | 'board'
  | 'metal'
  | 'cell'
  | `letter-${keyof typeof LETTERS}`

export type ControllerPiece = {
  part: XboxPartId
  finish: Finish
  geometry: THREE.BufferGeometry
  /** Edges worth a line of their own in the drawings. */
  edges: THREE.Vector3[][]
  /** Grid lines that show the curvature in the drawings. */
  mesh?: THREE.Vector3[][]
  /** Where the piece goes when the controller comes apart, in mm. */
  apart: THREE.Vector3
  /** Letters pressed into the surface. */
  label?: string
  /** Only there when the controller is open. */
  inside?: boolean
  /** Light effects that the drawings leave out. */
  effect?: boolean
}

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z)
const SIDES = [1, -1] as const
const Z = v(0, 0, 1)

/** The controller comes apart in layers, front to back; each part's place in the stack, in mm. */
const LAYER = {
  'front-shell': 62,
  sticks: 122,
  dpad: 100,
  buttons: 100,
  guide: 92,
  menu: 92,
  bumpers: 20,
  triggers: 12,
  board: 4,
  motors: -18,
  'back-shell': -56,
  battery: -96,
  door: -118,
} as const satisfies Record<XboxPartId, number>

/** Builds every piece, in place and in millimetres. */
export function buildController(): ControllerPiece[] {
  const pieces: ControllerPiece[] = []
  const front = shellGeometry('front')
  const back = shellGeometry('back')
  const onFront = surfaceOf(front, 'front')
  const onBack = surfaceOf(back, 'back')

  type Extra = Partial<Omit<ControllerPiece, 'part' | 'finish' | 'geometry'>>
  const add = (
    part: XboxPartId,
    finish: Finish,
    geometry: THREE.BufferGeometry,
    { edges = [], apart = v(0, 0, LAYER[part]), ...extra }: Extra = {},
  ) => pieces.push({ part, finish, geometry, edges, apart, ...extra })

  /** A frame standing on a shell at (x, y), leaning with the surface below it. */
  const frameAt = (x: number, y: number, side: ShellSide = 'front', lean = 0.8) => {
    const surface = side === 'front' ? onFront : onBack
    const reach = 4
    const normal = v(
      ((surface(x - reach, y) - surface(x + reach, y)) / (2 * reach)) * lean,
      ((surface(x, y - reach) - surface(x, y + reach)) / (2 * reach)) * lean,
      1,
    )
    if (side === 'back') normal.negate()
    return new THREE.Matrix4().compose(
      v(x, y, surface(x, y)),
      new THREE.Quaternion().setFromUnitVectors(Z, normal.normalize()),
      v(1, 1, 1),
    )
  }
  const move = (line: THREE.Vector3[], frame: THREE.Matrix4) =>
    line.map((point) => point.clone().applyMatrix4(frame))
  const drape = (line: readonly Point[], mirror: number, side: ShellSide, lift = 0.1) => {
    const surface = side === 'front' ? onFront : onBack
    const path = new THREE.CatmullRomCurve3(
      line.map(([x, y]) => v(x, y)),
      false,
      'centripetal',
    )
    return path.getSpacedPoints(80).map(({ x, y }) => {
      const z = surface(x * mirror, y)
      return v(x * mirror, y, z + (side === 'front' ? lift : -lift))
    })
  }
  /** Raised strokes, such as a letter, standing at `height` over a frame. */
  const strokes = (
    part: XboxPartId,
    finish: Finish,
    lines: readonly (readonly Point[])[],
    { scale = 1, height, radius }: { scale?: number; height: number; radius: number },
    frame: THREE.Matrix4,
  ) => {
    for (const line of lines) {
      const at = (z: number) => line.map(([x, y]) => v(x * scale, y * scale, z))
      add(part, finish, cord(at(height), radius).applyMatrix4(frame), {
        edges: [move(at(height + radius + 0.1), frame)],
      })
    }
  }

  // --- shells ----------------------------------------------------------------------------------
  const crease = Array.from({ length: 61 }, (_, i): Point => {
    const x = -PANEL_REACH + i
    return [x, creaseAt(x)]
  })
  add('front-shell', 'shell', front, {
    edges: [crease.map(([x, y]) => v(x, y, onFront(x, y) + 0.1))],
    mesh: shellGrid('front'),
  })
  add('back-shell', 'shell', back, {
    edges: SIDES.flatMap((side) => BACK_SEAMS.map((seam) => drape(seam, side, 'back'))),
    mesh: shellGrid('back'),
  })
  // sockets in the lower edge: the expansion port and the headset jack
  const downward = new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, -27.9, -5)
  const port = rounded(
    [
      [-8.6, -1.9],
      [8.6, -1.9],
      [7.4, 1.9],
      [-7.4, 1.9],
    ],
    0.9,
  )
  add('back-shell', 'dark', plate(port, 0.14, 1, 0.05).applyMatrix4(downward), {
    edges: [move(loop(port, 0.3), downward), move(loop(pill(11, 1.1), 0.35), downward)],
  })
  const jack = downward.clone().multiply(new THREE.Matrix4().makeTranslation(17, 0, 0.4))
  add(
    'back-shell',
    'dark',
    turned(
      [
        [2.5, -1],
        [2.5, 0.14],
        [0, 0.14],
      ],
      4,
      32,
    ).applyMatrix4(jack),
    { edges: [move(circle(2.5, 0.3, 32), jack), move(circle(1.6, 0.35, 32), jack)] },
  )

  // --- battery door ----------------------------------------------------------------------------
  {
    const [columns, rows] = [48, 36]
    const position: number[] = []
    const grid: number[] = []
    const index: number[] = []
    const spread = (t: number) => Math.sin((t - 0.5) * Math.PI)
    const middle = (DOOR.top + DOOR.bottom) / 2
    const tall = (DOOR.top - DOOR.bottom) / 2
    const at = (column: number, row: number, lift = 0) => {
      const a = spread(column / columns)
      const b = spread(row / rows)
      // a square with round corners, pushed out from a circle
      const round = 1 - 0.06 * (Math.abs(a) * Math.abs(b)) ** 6
      const [x, y] = [a * DOOR.half * round, middle + b * tall * round]
      const rim = Math.min((1 - Math.abs(a)) * DOOR.half, (1 - Math.abs(b)) * tall)
      const raise = rim < 0.01 ? -1.4 : 0.9 * Math.sqrt(1 - (1 - Math.min(1, rim / 1.2)) ** 2)
      return v(x, y, onBack(x, y) - raise - lift)
    }
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const point = at(column, row)
        position.push(point.x, point.y, point.z)
        grid.push(point.x / 4.2, point.y / 4.2)
        if (row > 0 && column > 0) {
          const b = row * (columns + 1) + column
          const a = b - columns - 1
          index.push(a - 1, b - 1, a, b - 1, b, a)
        }
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    geometry.setAttribute('aGrid', new THREE.Float32BufferAttribute(grid, 2))
    geometry.setIndex(index)
    geometry.computeVertexNormals()
    const line = (count: number, read: (i: number) => THREE.Vector3) =>
      Array.from({ length: count - 1 }, (_, i) => read(i + 1))
    const latch = frameAt(0, DOOR.top - 5, 'back')
    const grip = pill(13, 3.4)
    add('door', 'plastic', geometry, {
      mesh: [
        ...[6, 11, 16, 20, 25, 30].map((row) => line(columns, (i) => at(i, row, 0.1))),
        ...[8, 13, 18, 24, 30, 35, 40].map((column) => line(rows, (i) => at(column, i, 0.1))),
      ],
    })
    add('door', 'dark', plate(grip, 1.1, 0.4, 0.2).applyMatrix4(latch), {
      edges: [move(loop(grip, 1.2), latch), move(loop(pill(8, 0.9), 1.25), latch)],
    })
  }

  // --- sticks ----------------------------------------------------------------------------------
  for (const [x, y] of STICKS) {
    const { collar, cap, well } = STICK
    const frame = new THREE.Matrix4().makeTranslation(x, y, onFront(x, y) + well)
    add(
      'front-shell',
      'collar',
      turned(
        smooth(
          [
            [collar + 2.4, -2.6],
            [collar + 1, -0.5],
            [collar, 0.7],
            [collar - 1.1, 1.5],
            [collar - 1.9, 1.5],
            [collar - 2.4, 0.9],
          ],
          32,
        ),
        40,
      ).applyMatrix4(frame),
      {
        edges: [move(circle(collar - 1.5, 1.6), frame), move(circle(collar - 2.4, 1), frame)],
      },
    )
    add(
      'front-shell',
      'gloss',
      turned(
        smooth(
          [
            [collar - 2.4, 0.9],
            [collar - 3.4, 0.35],
            [7, 0.25],
            [0, 0.25],
          ],
          16,
        ),
        20,
      ).applyMatrix4(frame),
    )
    const rise = STICK.top - 13
    add(
      'sticks',
      'gloss',
      turned(
        smooth(
          [
            [6.6, 0.2],
            [6.2, 1.5],
            [5, 2.9],
            [3.7, 3.9],
            [3.5, 5.6],
            [4.4, 7.2],
            [6.4, 8 + rise],
          ],
          30,
        ),
        20,
      ).applyMatrix4(frame),
      {
        edges: [move(circle(3.5, 5), frame)],
        mesh: spokes(20, [
          [3.6, 4],
          [3.6, 6.6],
        ]).map((line) => move(line, frame)),
      },
    )
    add(
      'sticks',
      'rubber',
      turned(
        smooth(
          [
            [6.2, 7.8],
            [7.3, 8.1],
            [cap - 0.1, 8.8],
            [cap, 9.5],
            [cap, 11.6],
            [cap - 0.2, 12.5],
            [cap - 0.9, 13],
            [cap - 1.6, 12.9],
            [cap - 2.1, 12.2],
            [cap - 3.4, 11.7],
            [0, 11.4],
          ].map(([r, z]): Point => [r, z + rise]),
          60,
        ),
        40,
      ).applyMatrix4(frame),
      {
        edges: [cap - 0.3, cap - 2].map((r) => move(circle(r, 12.8 + rise), frame)),
        mesh: spokes(56, [
          [cap + 0.05, 9.4],
          [cap + 0.05, 11.9],
          [cap - 0.9, 13.1],
          [cap - 1.6, 13],
        ]).map((line) =>
          move(
            line.map((point) => point.setZ(point.z + rise)),
            frame,
          ),
        ),
      },
    )
  }

  // --- directional pad ---------------------------------------------------------------------------
  {
    const frame = frameAt(DPAD.x, DPAD.y)
    const { dish, reach, half } = DPAD
    add(
      'front-shell',
      'gloss',
      turned(
        smooth(
          [
            [dish, -1.6],
            [dish, 0.1],
            [dish - 0.4, 0.5],
            [dish - 1, 0.5],
            [dish - 1.8, 0.25],
            [0, 0.2],
          ],
          24,
        ),
        32,
      ).applyMatrix4(frame),
      { edges: [move(circle(dish, 0.4), frame), move(circle(dish - 1.2, 0.6), frame)] },
    )
    const cross = rounded(
      [
        [half, -reach],
        [half, -half],
        [reach, -half],
        [reach, half],
        [half, half],
        [half, reach],
        [-half, reach],
        [-half, half],
        [-reach, half],
        [-reach, -half],
        [-half, -half],
        [-half, -reach],
      ],
      [1.5, 0.5, 1.5, 1.5, 0.5, 1.5, 1.5, 0.5, 1.5, 1.5, 0.5, 1.5],
    )
    const inner = 0.82
    add('dpad', 'gloss', plate(cross, 3, 1, 0.9).applyMatrix4(frame), {
      edges: [
        move(loop(cross, 2), frame),
        // the arms slope down to a flat square in the middle
        ...[0, 1, 2, 3].flatMap((i) => {
          const turn = new THREE.Matrix4().makeRotationZ((i * Math.PI) / 2)
          return [
            [v(-half * inner, half, 3.1), v(half * inner, half, 3.1)],
            [v(-half * inner, half, 3.1), v(-half * inner, reach - 0.8, 3.1)],
            [v(half * inner, half, 3.1), v(half * inner, reach - 0.8, 3.1)],
            [v(-half * inner, reach - 0.8, 3.1), v(half * inner, reach - 0.8, 3.1)],
          ].map((line) => move(move(line, turn), frame))
        }),
      ],
    })
  }

  // --- action buttons ----------------------------------------------------------------------------
  for (const { letter, dx, dy } of FACE_BUTTONS) {
    const frame = frameAt(FACE.x + dx * FACE.gap, FACE.y + dy * FACE.gap)
    const r = FACE.radius
    add(
      'buttons',
      'gloss',
      turned(
        smooth(
          [
            [r, -3],
            [r, -0.4],
            [r, 1.5],
            [r - 0.35, 2.2],
            [r - 1.3, 2.7],
            [r - 3, 3],
            [0, 3.15],
          ],
          36,
        ),
        24,
      ).applyMatrix4(frame),
      { edges: [move(circle(r, 1.6), frame), move(circle(r - 0.9, 2.6), frame)] },
    )
    add(
      'front-shell',
      'dark',
      turned(
        [
          [r + 0.6, -0.4],
          [r + 0.6, 0.12],
          [r - 0.1, 0.12],
        ],
        24,
      ).applyMatrix4(frame),
      { edges: [move(circle(r + 0.6, 0.2), frame)] },
    )
    strokes(
      'buttons',
      `letter-${letter}`,
      LETTERS[letter],
      { scale: r, height: 2.95, radius: 0.54 },
      frame,
    )
  }

  // --- guide, view and menu ----------------------------------------------------------------------
  {
    const frame = frameAt(0, GUIDE.y, 'front', 1)
    const r = GUIDE.radius
    add(
      'guide',
      'silver',
      turned(
        smooth(
          [
            [r, -2],
            [r, 0.3],
            [r - 0.4, 0.8],
            [r - 2, 1.15],
            [0, 1.35],
          ],
          30,
        ),
        24,
      ).applyMatrix4(frame),
      { edges: [move(circle(r, 0.5), frame)] },
    )
    add(
      'front-shell',
      'dark',
      turned(
        [
          [r + 0.7, -0.6],
          [r + 0.7, 0.14],
          [r - 0.1, 0.14],
        ],
        24,
      ).applyMatrix4(frame),
      { edges: [move(circle(r + 0.7, 0.25), frame)] },
    )
    strokes('guide', 'light', SIGNS.power, { height: 1.15, radius: 0.48 }, frame)
    add('guide', 'halo', glow(11).applyMatrix4(frame.clone().multiply(lifted(1.9))), {
      effect: true,
    })
  }
  for (const [side, sign] of [
    [-1, 'view'],
    [1, 'menu'],
  ] as const) {
    const frame = frameAt(MENU.x * side, MENU.y)
    const r = MENU.radius
    add(
      'menu',
      'gloss',
      turned(
        smooth(
          [
            [r, -2],
            [r, 0.5],
            [r - 0.3, 1],
            [r - 1.2, 1.25],
            [0, 1.35],
          ],
          24,
        ),
        16,
        48,
      ).applyMatrix4(frame),
      { edges: [move(circle(r, 0.7), frame)] },
    )
    add(
      'front-shell',
      'dark',
      turned(
        [
          [r + 0.45, -0.4],
          [r + 0.45, 0.1],
          [r - 0.1, 0.1],
        ],
        16,
        48,
      ).applyMatrix4(frame),
      { edges: [move(circle(r + 0.45, 0.2), frame)] },
    )
    strokes('menu', 'glyph', SIGNS[sign], { height: 1.25, radius: 0.16 }, frame)
  }

  // --- bumpers and the bridge between them -------------------------------------------------------
  for (const side of SIDES) {
    const geometry = band(
      [
        { at: [20.6, 41.3, -6.4], across: 3.9, deep: 6.6 },
        { at: [31, 41.3, -6.4], across: 4.3, deep: 6.6 },
        { at: [41, 39.4, -6.6], across: 4.4, deep: 6.6 },
        { at: [49.4, 35.2, -7.2], across: 4.2, deep: 6.4 },
        { at: [55.6, 28.6, -8.2], across: 3.3, deep: 5.4 },
      ],
      [14, 3.4],
      3.6,
    )
    if (side < 0) mirrored(geometry)
    add('bumpers', 'gloss', geometry, {
      mesh: surfaceLines(geometry, 49),
      label: side > 0 ? 'RB' : 'LB',
    })
  }
  const bridge = band(
    [
      { at: [-20.2, 41.1, -6.4], across: 3.7, deep: 6.6 },
      { at: [0, 41.3, -6.4], across: 3.7, deep: 6.6 },
      { at: [20.2, 41.1, -6.4], across: 3.7, deep: 6.6 },
    ],
    [18, 18],
    4,
  )
  add('bumpers', 'plastic', bridge, { mesh: surfaceLines(bridge, 49) })
  const upward = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 45, -6.4)
  const usb = rounded(
    [
      [-4, -1.3],
      [4, -1.3],
      [3.2, 1.3],
      [-3.2, 1.3],
    ],
    0.6,
  )
  add('bumpers', 'dark', plate(usb, 0.14, 1, 0.05).applyMatrix4(upward), {
    edges: [move(loop(usb, 0.3), upward)],
  })
  const pair = upward.clone().multiply(new THREE.Matrix4().makeTranslation(-13.4, 0, 0))
  add(
    'bumpers',
    'dark',
    turned(
      [
        [1.5, -1],
        [1.5, 0.3],
        [0, 0.4],
      ],
      4,
      28,
    ).applyMatrix4(pair),
    { edges: [move(circle(1.5, 0.5, 28), pair)] },
  )

  // --- triggers ------------------------------------------------------------------------------------
  for (const side of SIDES) {
    const place = new THREE.Matrix4().makeShear(TRIGGER.slope, 0, 0, 0, 0, 0)
    place.setPosition(TRIGGER.x, 0, 0)
    const geometry = loft(
      [
        { at: [35.6, -12.6], halfWidth: 12.6, halfHeight: 5.6 },
        { at: [35, -18.6], halfWidth: 12.4, halfHeight: 5.6 },
        { at: [32, -24.6], halfWidth: 11.8, halfHeight: 4.9 },
        { at: [27.4, -29], halfWidth: 11, halfHeight: 3.8 },
        { at: [22.6, -32.4], halfWidth: 10.2, halfHeight: 2.7 },
        { at: [18.8, -36.6], halfWidth: 9.4, halfHeight: 1.7 },
      ],
      [12, 3],
      3.2,
    ).applyMatrix4(place)
    geometry.computeVertexNormals()
    if (side < 0) mirrored(geometry)
    add('triggers', 'plastic', geometry, {
      mesh: surfaceLines(geometry, 57),
      label: side > 0 ? 'RT' : 'LT',
      apart: v(26 * side, 20, LAYER.triggers),
    })
  }

  // --- what is inside ------------------------------------------------------------------------------
  const box = (width: number, height: number, radius = 0.6) =>
    rounded(
      [
        [-width / 2, -height / 2],
        [width / 2, -height / 2],
        [width / 2, height / 2],
        [-width / 2, height / 2],
      ],
      radius,
    )
  const inside = (
    part: XboxPartId,
    finish: Finish,
    outline: readonly Point[],
    thickness: number,
    at: THREE.Vector3,
  ) => {
    const frame = new THREE.Matrix4().setPosition(at)
    add(
      part,
      finish,
      plate(outline, thickness, 0, Math.min(0.4, thickness / 3)).applyMatrix4(frame),
      {
        edges: [move(loop(outline, thickness), frame), move(loop(outline, 0), frame)],
        inside: true,
      },
    )
  }
  const half: Point[] = [
    [0, -22],
    [26, -22],
    [32, -16],
    [42, -14],
    [52, -2],
    [54, 14],
    [50, 28],
    [38, 34],
    [28, 34],
    [24, 30],
    [0, 30],
  ]
  const board = rounded(
    [
      ...half,
      ...half
        .slice(1, -1)
        .reverse()
        .map(([x, y]): Point => [-x, y]),
    ],
    1.6,
  )
  inside('board', 'board', board, 1.4, v(0, 0, 0))
  inside('board', 'dark', box(12, 12), 1.6, v(2, 6, 1.4))
  inside('board', 'dark', box(7, 5), 1.2, v(-4, -14, 1.4))
  inside('board', 'dark', box(5, 8), 1.2, v(15, 22, 1.4))
  inside('board', 'metal', box(9, 6), 2.6, v(0, 27, 1.4))
  for (const [x, y] of STICKS) {
    inside('board', 'metal', box(16, 16, 1.4), 6.4, v(x, y, 1.4))
    inside('board', 'dark', circleOf(3.2), 3, v(x, y, 7.8))
  }
  for (const [x, y] of [...FACE_BUTTONS].map(({ dx, dy }) => [
    FACE.x + dx * FACE.gap,
    FACE.y + dy * FACE.gap,
  ])) {
    inside('board', 'metal', circleOf(3.4), 0.5, v(x, y, 1.4))
  }
  for (const side of SIDES) {
    // a motor with an off-centre weight in each grip; the left one is the heavier
    const size = side < 0 ? 11 : 9
    const reel = new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(0.35, 0.25 * side, 0))
      .setPosition(54 * side, -14, -8)
    add(
      'motors',
      'metal',
      turned(
        [
          [0, -7],
          [size - 0.5, -7],
          [size, -6.4],
          [size, 6.4],
          [size - 0.5, 7],
          [2.4, 7],
          [2.2, 8],
          [1, 8],
          [1, 11.6],
          [0, 11.6],
        ],
        24,
      ).applyMatrix4(reel),
      {
        edges: [
          ...[6.6, 4.2, -6.6].map((z) => move(circle(size, z), reel)),
          move(circle(2.3, 8.1), reel),
        ],
        inside: true,
        apart: v(6 * side, 0, LAYER.motors),
      },
    )
    const weight = rounded(
      [
        [-size * 0.8, 0.6],
        [-size * 0.5, -size * 0.66],
        [size * 0.5, -size * 0.66],
        [size * 0.8, 0.6],
      ],
      [1, 3, 3, 1],
    )
    const onAxle = reel.clone().multiply(lifted(8.6))
    add('motors', 'dark', plate(weight, 2.6, 0, 0.4).applyMatrix4(onAxle), {
      edges: [move(loop(weight, 2.7), onAxle), move(loop(weight, 0), onAxle)],
      inside: true,
      apart: v(6 * side, 0, LAYER.motors),
    })
  }
  for (const side of SIDES) {
    const cell = new THREE.Matrix4()
      .makeRotationY((side * Math.PI) / 2)
      .setPosition(0, 5 + side * 7.6, -11)
    add(
      'battery',
      'cell',
      turned(
        [
          [0, -24.6],
          [6.4, -24.6],
          [7, -24],
          [7, 23.2],
          [6.4, 23.8],
          [2.8, 23.8],
          [2.6, 25.2],
          [0, 25.2],
        ],
        20,
      ).applyMatrix4(cell),
      {
        edges: [
          ...[-24, 14, 23.4].map((z) => move(circle(7.05, z), cell)),
          move(circle(2.7, 25.2, 32), cell),
        ],
        inside: true,
      },
    )
  }

  return pieces
}

const lifted = (z: number) => new THREE.Matrix4().makeTranslation(0, 0, z)
const circleOf = (radius: number): Point[] =>
  circle(radius, 0, 36)
    .slice(0, -1)
    .map(({ x, y }) => [x, y])

/** Lines along a turned part, evenly spread around it. */
function spokes(count: number, profile: readonly Point[]) {
  return Array.from({ length: count }, (_, i) => {
    const turn = (i / count) * Math.PI * 2
    return profile.map(([r, z]) => v(Math.cos(turn) * r, Math.sin(turn) * r, z))
  })
}

/** A square that the halo material fades out from the middle; `uv` runs from -1 to 1. */
function glow(radius: number) {
  const geometry = new THREE.PlaneGeometry(radius * 2, radius * 2)
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 - 1, uv.getY(i) * 2 - 1)
  return withGrid(geometry)
}
