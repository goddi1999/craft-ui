import * as THREE from 'three'

import { shellGeometry, shellGrid, surfaceOf } from './body'
import {
  BACK_SEAMS,
  DPAD,
  FACE,
  FACE_BUTTONS,
  FRONT_SEAM,
  GLYPHS,
  HOLES,
  PILL,
  type Point,
  SCREWS,
  STICK,
  TOUCHPAD,
  TRIGGER,
} from './dimensions'
import type { ControllerPartId } from './parts-list'
import { circle, cord, loft, loop, pill, plate, rounded, smooth, turned, withGrid } from './shapes'

/** The assemblies of the controller, in the order of the parts list. */
export type Finish =
  | 'shell'
  | 'plastic'
  | 'middle'
  | 'gloss'
  | 'rubber'
  | 'dark'
  | 'glyph'
  | 'light'
  | 'led'
  | 'halo'
  | 'board'
  | 'metal'

export type ControllerPiece = {
  part: ControllerPartId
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

/** Half the width of the touch pad at a height, with its lower corners rounded off. */
function padHalf(y: number) {
  const { top, bottom, topHalf, bottomHalf, corner } = TOUCHPAD
  const half = THREE.MathUtils.mapLinear(y, bottom, top, bottomHalf, topHalf)
  const fromBottom = Math.min(corner, Math.max(0, y - bottom))
  const fromTop = Math.min(2.5, Math.max(0, top - y))
  return (
    half -
    (corner - Math.sqrt(corner ** 2 - (corner - fromBottom) ** 2)) -
    (2.5 - Math.sqrt(2.5 ** 2 - (2.5 - fromTop) ** 2))
  )
}
/** The pad's upper edge follows the gentle arch of the body. */
const padTop = (x: number) => TOUCHPAD.top - 0.0016 * x * x

/** Builds every piece, in place and in millimetres. */
export function buildController(): ControllerPiece[] {
  const pieces: ControllerPiece[] = []
  const front = shellGeometry('front')
  const back = shellGeometry('back')
  const onFront = surfaceOf(front, 'front')
  const onBack = surfaceOf(back, 'back')

  const add = (piece: Omit<ControllerPiece, 'edges'> & { edges?: THREE.Vector3[][] }) =>
    pieces.push({ edges: [], ...piece })

  /** A frame standing on a shell at (x, y), leaning with the surface below it. */
  const frameAt = (x: number, y: number, turn = 0, side: 'front' | 'back' = 'front') => {
    const surface = side === 'front' ? onFront : onBack
    const reach = 4
    const normal = v(
      (surface(x - reach, y) - surface(x + reach, y)) / (2 * reach),
      (surface(x, y - reach) - surface(x, y + reach)) / (2 * reach),
      1,
    )
    // small parts stand straighter than the surface below them
    normal.x *= 0.7
    normal.y *= 0.7
    if (side === 'back') normal.negate()
    return new THREE.Matrix4()
      .compose(
        v(x, y, surface(x, y)),
        new THREE.Quaternion().setFromUnitVectors(Z, normal.normalize()),
        v(1, 1, 1),
      )
      .multiply(new THREE.Matrix4().makeRotationZ(THREE.MathUtils.degToRad(turn)))
  }
  const move = (line: THREE.Vector3[], frame: THREE.Matrix4) =>
    line.map((point) => point.clone().applyMatrix4(frame))
  const drape = (line: readonly Point[], mirror: number, side: 'front' | 'back', lift = 0.1) => {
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

  // --- shells ----------------------------------------------------------------------------------
  add({
    part: 'front-shell',
    finish: 'shell',
    geometry: front,
    edges: SIDES.map((side) => drape(FRONT_SEAM, side, 'front')),
    mesh: shellGrid('front'),
    apart: v(0, 0, 40),
  })
  add({
    part: 'back-shell',
    finish: 'shell',
    geometry: back,
    edges: SIDES.flatMap((side) => BACK_SEAMS.map((seam) => drape(seam, side, 'back'))),
    mesh: shellGrid('back'),
    apart: v(0, 0, -74),
  })
  for (const side of SIDES) {
    for (const [x, y] of SCREWS) {
      const frame = frameAt(x * side, y, 0, 'back')
      add({
        part: 'back-shell',
        finish: 'dark',
        geometry: turned(
          [
            [1.7, 0],
            [1.7, 0.14],
            [1.1, 0.14],
            [1, 0.06],
            [0, 0.06],
          ],
          8,
          28,
        ).applyMatrix4(frame),
        edges: [move(circle(1.7, 0.2), frame), move(circle(0.95, 0.2), frame)],
        apart: v(0, 0, -74),
      })
    }
  }
  // sockets along the edge: USB-C on top, jack and contacts below
  const upward = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 46.15, -9)
  const usb = pill(9.2, 3.3)
  add({
    part: 'back-shell',
    finish: 'dark',
    geometry: plate(usb, 0.12, 1, 0.05).applyMatrix4(upward),
    edges: [move(loop(usb, 0.3), upward), move(loop(pill(7.4, 1.3), 0.3), upward)],
    apart: v(0, 0, -74),
  })
  const downward = new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, -16.3, 0.4)
  const socket = pill(8.4, 2.6)
  const jack = circle(2.1, 0.3, 32).map((point) => point.add(v(9.4, 0)))
  add({
    part: 'front-shell',
    finish: 'dark',
    geometry: plate(socket, 0.16, 1, 0.05).applyMatrix4(downward),
    edges: [move(loop(socket, 0.3), downward), move(jack, downward)],
    apart: v(0, 0, 40),
  })

  // --- touch pad and its light -------------------------------------------------------------------
  {
    const [columns, rows] = [72, 48]
    const position: number[] = []
    const grid: number[] = []
    const index: number[] = []
    const spread = (t: number) =>
      Math.sin(((t - 0.5) * Math.PI * 0.98) / 1) / Math.sin(0.49 * Math.PI)
    const at = (column: number, row: number, lift = 0) => {
      const { bottom, top } = TOUCHPAD
      const nominal = bottom + ((spread(row / rows) + 1) / 2) * (top - bottom)
      const half = padHalf(nominal)
      const x = spread(column / columns) * half
      const y = bottom + ((nominal - bottom) / (top - bottom)) * (padTop(x) - bottom)
      const rim = Math.min(half - Math.abs(x), y - bottom, padTop(x) - y)
      const round = 1 - Math.min(1, rim / 1.1)
      const raise = rim < 0.01 ? -2.2 : 1.1 * Math.sqrt(1 - round * round) - 0.1
      return v(x, y, onFront(x, y) + raise + lift)
    }
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const point = at(column, row)
        position.push(point.x, point.y, point.z)
        grid.push(point.x / 4.2, (point.y - TOUCHPAD.bottom) / 4.2)
        if (row > 0 && column > 0) {
          const b = row * (columns + 1) + column
          const a = b - columns - 1
          index.push(a - 1, a, b - 1, b - 1, a, b)
        }
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    geometry.setAttribute('aGrid', new THREE.Float32BufferAttribute(grid, 2))
    geometry.setIndex(index)
    geometry.computeVertexNormals()
    const across = (count: number, size: number) =>
      Array.from({ length: count }, (_, i) => Math.round(((i + 1) / (count + 1)) * size))
    add({
      part: 'touchpad',
      finish: 'plastic',
      geometry,
      mesh: [
        ...across(7, rows).map((row) =>
          Array.from({ length: columns - 1 }, (_, i) => at(i + 1, row, 0.1)),
        ),
        ...across(13, columns).map((column) =>
          Array.from({ length: rows - 1 }, (_, i) => at(column, i + 1, 0.1)),
        ),
      ],
      apart: v(0, 26, 84),
    })

    // the gap around the pad, where the light comes out
    const { top, bottom, corner } = TOUCHPAD
    const gap = (out: number): Point[] => {
      const bend = bottom + corner
      const centre = padHalf(bend) - corner
      return [
        ...Array.from({ length: 12 }, (_, i): Point => {
          const y = THREE.MathUtils.lerp(top - 2.6, bend + 1, i / 11)
          return [padHalf(y) + out, y]
        }),
        ...Array.from({ length: 10 }, (_, i): Point => {
          const turn = (-i / 9) * (Math.PI / 2)
          return [centre + Math.cos(turn) * (corner + out), bend + Math.sin(turn) * (corner + out)]
        }),
      ]
    }
    for (const side of SIDES) {
      // the strip stops halfway around the lower corner
      const line = drape(gap(0.75).slice(0, -4), side, 'front', 0.28)
      add({
        part: 'touchpad',
        finish: 'light',
        geometry: cord(line, 0.3),
        edges: [drape(gap(1.6), side, 'front', 0.2), drape(gap(-0.1), side, 'front', 0.6)],
        apart: v(0, 26, 84),
      })
      add({
        part: 'touchpad',
        finish: 'halo',
        geometry: ribbon(line, 5.5),
        apart: v(0, 26, 84),
        effect: true,
      })
    }
    const led = [-5, -2.5, 0, 2.5, 5].map((x) => v(x, 14.6, onFront(x, 14.6) + 0.25))
    add({
      part: 'touchpad',
      finish: 'led',
      geometry: cord(led, 0.4),
      edges: [
        Array.from({ length: 41 }, (_, i) => {
          const x = -21.1 + i * 1.055
          return v(x, 14.2, onFront(x, 14.2) + 0.2)
        }),
      ],
      apart: v(0, 26, 84),
    })
    add({
      part: 'touchpad',
      finish: 'halo',
      geometry: ribbon(
        Array.from({ length: 15 }, (_, i) =>
          v(-10.5 + i * 1.5, 14.6, onFront(-10.5 + i * 1.5, 14.6) + 0.3),
        ),
        4,
        true,
      ),
      apart: v(0, 26, 84),
      effect: true,
    })
  }

  // --- directional and action buttons ------------------------------------------------------------
  const { half, from, to } = DPAD
  const key = rounded(
    [
      [-half, to],
      [-half, from + half + 0.6],
      [0, from],
      [half, from + half + 0.6],
      [half, to],
    ],
    [2.4, 2, 1.4, 2, 2.4],
  ).reverse()
  const well = key.map(([x, y]): Point => [x * 1.13, (y - 7.6) * 1.11 + 7.6])
  for (const turn of [0, 90, 180, 270]) {
    const frame = frameAt(DPAD.x, DPAD.y, turn)
    const arrow: Point[] = [
      [0, 11],
      [-1.25, 9.4],
      [1.25, 9.4],
    ]
    add({
      part: 'dpad',
      finish: 'gloss',
      geometry: plate(key, 1.9, 4, 0.7).applyMatrix4(frame),
      edges: [
        move(loop(key, 1.4), frame),
        move(
          loop(
            key.map(([x, y]): Point => [x * 0.82, (y - 7.6) * 0.84 + 7.6]),
            2,
          ),
          frame,
        ),
      ],
      apart: v(-64, 4, 56),
    })
    add({
      part: 'dpad',
      finish: 'dark',
      geometry: plate(well, 0.12, 1, 0.05).applyMatrix4(frame),
      edges: [move(loop(well, 0.2), frame)],
      apart: v(0, 0, 40),
    })
    add({
      part: 'dpad',
      finish: 'glyph',
      geometry: plate(arrow, 1.97, 0, 0.01).applyMatrix4(frame),
      edges: [move(loop(arrow, 2.05), frame)],
      apart: v(-64, 4, 56),
    })
  }
  for (const { glyph, dx, dy } of FACE_BUTTONS) {
    const frame = frameAt(FACE.x + dx * FACE.gap, FACE.y + dy * FACE.gap)
    const r = FACE.radius
    add({
      part: 'buttons',
      finish: 'gloss',
      geometry: turned(
        smooth(
          [
            [r, -4],
            [r, -1],
            [r, 0.7],
            [r - 0.3, 1.25],
            [r - 1.1, 1.5],
            [r - 3, 1.62],
            [0, 1.7],
          ],
          36,
        ),
        24,
      ).applyMatrix4(frame),
      edges: [move(circle(r, 0.8), frame)],
      apart: v(30, 10, 70),
    })
    add({
      part: 'buttons',
      finish: 'dark',
      geometry: turned(
        [
          [r + 0.65, -0.4],
          [r + 0.65, 0.12],
          [r - 0.1, 0.12],
        ],
        24,
      ).applyMatrix4(frame),
      edges: [move(circle(r + 0.65, 0.2), frame)],
      apart: v(0, 0, 40),
    })
    for (const line of GLYPHS[glyph]) {
      const points = (line as readonly Point[]).map(([x, y]) => v(x * r, y * r, 1.66))
      add({
        part: 'buttons',
        finish: 'glyph',
        geometry: cord(points, 0.2).applyMatrix4(frame),
        edges: [
          move(
            points.map((point) => point.clone().setZ(1.95)),
            frame,
          ),
        ],
        apart: v(30, 10, 70),
      })
    }
  }

  // --- sticks --------------------------------------------------------------------------------------
  for (const side of SIDES) {
    const ground = onFront(STICK.x * side, STICK.y)
    const frame = new THREE.Matrix4().makeTranslation(STICK.x * side, STICK.y, ground)
    const { collar, cap } = STICK
    add({
      part: 'sticks',
      finish: 'middle',
      geometry: turned(
        smooth(
          [
            [collar + 0.6, -9.5],
            [collar + 0.3, -5],
            [collar, -1],
            [collar - 0.5, 1.3],
            [collar - 1.5, 2.7],
            [collar - 2.4, 3],
            [collar - 2.9, 2.5],
          ],
          36,
        ),
        40,
      ).applyMatrix4(frame),
      edges: [
        move(circle(collar, -0.6), frame),
        move(circle(collar - 1.5, 2.8), frame),
        move(circle(collar - 2.9, 2.6), frame),
      ],
      mesh: [0.5, 1.7].map((z) => move(circle(collar - 0.35 - z * 0.3, z), frame)),
      apart: v(0, 0, 40),
    })
    add({
      part: 'sticks',
      finish: 'dark',
      geometry: turned(
        smooth(
          [
            [collar - 2.9, 2.5],
            [9, 0.9],
            [6, 0.5],
            [0, 0.5],
          ],
          16,
        ),
        20,
      ).applyMatrix4(frame),
      apart: v(0, 0, 40),
    })
    const rise = STICK.top - 13
    add({
      part: 'sticks',
      finish: 'gloss',
      geometry: turned(
        smooth(
          [
            [5.6, 0.4],
            [4.4, 1.4],
            [3.7, 3],
            [3.7, 5.4],
            [4.6, 6.8],
            [7, 7.6 + rise],
          ],
          30,
        ),
        20,
      ).applyMatrix4(frame),
      edges: [move(circle(3.7, 4), frame)],
      mesh: spokes(20, [
        [3.7, 2],
        [3.7, 6],
      ]).map((line) => move(line, frame)),
      apart: v(0, -6, 92),
    })
    add({
      part: 'sticks',
      finish: 'rubber',
      geometry: turned(
        smooth(
          [
            [6.8, 7.5],
            [7.9, 7.9],
            [cap - 0.15, 8.7],
            [cap, 9.6],
            [cap, 10.9],
            [cap - 0.3, 12],
            [cap - 1.1, 12.8],
            [cap - 2, 12.9],
            [cap - 2.8, 12.4],
            [cap - 4.4, 11.8],
            [0, 11.5],
          ].map(([r, z]): Point => [r, z + rise]),
          60,
        ),
        40,
      ).applyMatrix4(frame),
      edges: [cap - 0.35, cap - 2.75].map((r) => move(circle(r, 12.6 + rise), frame)),
      mesh: spokes(48, [
        [cap + 0.05, 9],
        [cap + 0.05, 11.2],
        [cap - 1.2, 13],
        [cap - 2.4, 12.95],
      ]).map((line) => move(line, frame)),
      apart: v(0, -6, 92),
    })
  }

  // --- bumpers and triggers ---------------------------------------------------------------------------
  for (const side of SIDES) {
    const place = new THREE.Matrix4().set(
      side,
      0,
      0,
      TRIGGER.x * side,
      TRIGGER.slope,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
    )
    const lofted = (
      part: 'bumpers' | 'triggers',
      stops: Parameters<typeof loft>[0],
      ends: Point,
      square: number,
      apart: THREE.Vector3,
    ) => {
      const geometry = loft(stops, ends, square).applyMatrix4(place)
      if (side < 0) {
        // a mirrored shape is inside out until its triangles turn around
        const index = geometry.getIndex()!
        for (let i = 0; i < index.count; i += 3) {
          const a = index.getX(i)
          index.setX(i, index.getX(i + 1))
          index.setX(i + 1, a)
        }
        geometry.computeVertexNormals()
      }
      add({
        part,
        finish: 'plastic',
        geometry,
        apart,
        mesh: loftGrid(geometry),
        label: `${side > 0 ? 'R' : 'L'}${part === 'bumpers' ? 1 : 2}`,
      })
    }
    lofted(
      'bumpers',
      [
        { at: [40.2, -0.6], halfWidth: 10.4, halfHeight: 5.2 },
        { at: [41.6, -4.5], halfWidth: 10.6, halfHeight: 5.6 },
        { at: [41.8, -9], halfWidth: 10.6, halfHeight: 5.6 },
        { at: [41, -12.8], halfWidth: 10.4, halfHeight: 5.2 },
      ],
      [4, 9],
      3.6,
      v(0, 34, 10),
    )
    lofted(
      'triggers',
      [
        { at: [40.2, -13.2], halfWidth: 10.4, halfHeight: 5.4 },
        { at: [39, -19], halfWidth: 10.5, halfHeight: 5.8 },
        { at: [35.6, -24.4], halfWidth: 10.4, halfHeight: 5.2 },
        { at: [31, -28.6], halfWidth: 10, halfHeight: 3.8 },
        { at: [26.6, -32.6], halfWidth: 9.4, halfHeight: 2.2 },
      ],
      [9, 3],
      3.4,
      v(0, 40, -34),
    )
  }

  // --- small keys on the front ----------------------------------------------------------------------------
  for (const side of SIDES) {
    const frame = frameAt(PILL.x * side, PILL.y, -PILL.turn * side)
    const shape = pill(PILL.width, PILL.height)
    const rim = pill(PILL.width + 1, PILL.height + 1)
    add({
      part: 'pills',
      finish: 'gloss',
      geometry: plate(shape, 1.2, 3, 0.5).applyMatrix4(frame),
      edges: [move(loop(shape, 1), frame)],
      apart: v(0, 0, 62),
    })
    add({
      part: 'pills',
      finish: 'dark',
      geometry: plate(rim, 0.1, 1, 0.05).applyMatrix4(frame),
      edges: [move(loop(rim, 0.2), frame)],
      apart: v(0, 0, 40),
    })
  }
  for (const [x, y] of HOLES) {
    const frame = frameAt(x, y)
    add({
      part: 'centre',
      finish: 'dark',
      geometry: turned(
        [
          [0.95, 0],
          [0.95, 0.1],
          [0, 0.1],
        ],
        4,
        20,
      ).applyMatrix4(frame),
      edges: [move(circle(0.95, 0.2, 24), frame)],
      apart: v(0, 0, 40),
    })
  }
  {
    const home = frameAt(0, -0.8)
    const lens: Point[] = Array.from({ length: 48 }, (_, i) => {
      const turn = (i / 48) * Math.PI * 2
      return [Math.cos(turn) * 4.6, Math.sin(turn) * 3.1 * Math.abs(Math.sin(turn)) ** 0.35]
    })
    const bar = pill(1.5, 5)
    add({
      part: 'centre',
      finish: 'gloss',
      geometry: plate(lens, 0.5, 2, 0.3).applyMatrix4(home),
      edges: [move(loop(lens, 0.5), home)],
      apart: v(0, 0, 52),
    })
    add({
      part: 'centre',
      finish: 'glyph',
      geometry: plate(bar, 0.72, 0, 0.1).applyMatrix4(home),
      edges: [move(loop(bar, 0.9), home)],
      apart: v(0, 0, 52),
    })
    const mute = frameAt(0, -9.6)
    const key = pill(7.2, 2)
    add({
      part: 'centre',
      finish: 'gloss',
      geometry: plate(key, 0.8, 2, 0.35).applyMatrix4(mute),
      edges: [move(loop(key, 0.8), mute)],
      apart: v(0, 0, 52),
    })
  }

  // --- what is inside -------------------------------------------------------------------------------------
  const inside = (
    part: ControllerPartId,
    finish: Finish,
    outline: readonly Point[],
    thickness: number,
    at: THREE.Vector3,
    apart: THREE.Vector3,
  ) => {
    const frame = new THREE.Matrix4().setPosition(at)
    add({
      part,
      finish,
      geometry: plate(outline, thickness, 0, Math.min(0.4, thickness / 3)).applyMatrix4(frame),
      edges: [move(loop(outline, thickness), frame), move(loop(outline, 0), frame)],
      apart,
      inside: true,
    })
  }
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
  const boardApart = v(0, 0, -4)
  const half0: Point[] = [
    [0, -13],
    [20, -13],
    [24, -10],
    [38, -10],
    [42, -4],
    [56, 2],
    [59, 12],
    [56, 30],
    [40, 36],
    [34, 32],
    [30, 38],
    [0, 38],
  ]
  const boardShape = rounded(
    [
      ...half0,
      ...half0
        .slice(1, -1)
        .reverse()
        .map(([x, y]): Point => [-x, y]),
    ],
    1.6,
  )
  inside('board', 'board', boardShape, 1.4, v(0, 0, 1), boardApart)
  inside('board', 'dark', box(13, 13), 1.6, v(0, 20, 2.4), boardApart)
  inside('board', 'dark', box(8, 6), 1.2, v(-16, 24, 2.4), boardApart)
  inside('board', 'dark', box(6, 9), 1.2, v(16, 22, 2.4), boardApart)
  inside('board', 'metal', box(9.4, 7.4), 3.2, v(0, 34, -2.4), boardApart)
  for (const side of SIDES) {
    inside('board', 'metal', box(17, 17, 2), 7, v(STICK.x * side, STICK.y, 2.4), boardApart)
    const reel = new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(0.5, 0.5 * side, 0))
      .setPosition(60 * side, -14, -14)
    add({
      part: 'haptics',
      finish: 'metal',
      geometry: turned(
        [
          [8.6, -8],
          [9, -7.4],
          [9, 7.4],
          [8.6, 8],
          [3, 8],
          [2.8, 8.8],
          [0, 8.8],
        ],
        24,
      ).applyMatrix4(reel),
      edges: [
        move(circle(9, 7.6), reel),
        move(circle(9, -7.6), reel),
        move(circle(9, 5), reel),
        move(circle(2.9, 8.9), reel),
      ],
      apart: v(18 * side, -30, -20),
      inside: true,
    })
  }
  inside('battery', 'plastic', box(46, 28, 2), 9, v(0, 12, -13), v(0, 4, -34))

  return pieces
}

/** Lines along a turned part, evenly spread around it. */
function spokes(count: number, profile: readonly Point[]) {
  return Array.from({ length: count }, (_, i) => {
    const turn = (i / count) * Math.PI * 2
    return profile.map(([r, z]) => v(Math.cos(turn) * r, Math.sin(turn) * r, z))
  })
}

/** Every fourth ring and line of a loft, read back from its vertices. */
function loftGrid(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute('position')
  const [along, around] = [49, 57]
  const at = (i: number, k: number) =>
    new THREE.Vector3().fromBufferAttribute(position, i * around + k)
  return [
    ...Array.from({ length: 10 }, (_, i) =>
      Array.from({ length: around }, (_, k) => at(4 + i * 4 + (i > 4 ? 1 : 0), k)),
    ),
    ...Array.from({ length: 14 }, (_, k) => Array.from({ length: along }, (_, i) => at(i, k * 4))),
  ]
}

/** A soft band along a line, `uv.y` running from -1 to 1 across it and `uv.x` along it. */
function ribbon(line: readonly THREE.Vector3[], width: number, faded = false) {
  const position: number[] = []
  const uv: number[] = []
  const index: number[] = []
  line.forEach((point, i) => {
    const ahead = line[Math.min(line.length - 1, i + 1)].clone().sub(line[Math.max(0, i - 1)])
    const across = v(-ahead.y, ahead.x).normalize()
    for (const edge of [-1, 1]) {
      position.push(
        point.x + (across.x * edge * width) / 2,
        point.y + (across.y * edge * width) / 2,
        point.z + 0.5,
      )
      uv.push(faded ? i / (line.length - 1) : 0.15 + (0.7 * i) / (line.length - 1), edge)
    }
    if (i > 0) index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1)
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  return withGrid(geometry)
}
