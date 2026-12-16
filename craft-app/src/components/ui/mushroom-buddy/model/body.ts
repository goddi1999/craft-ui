import { createSurface, turned } from './surface'

/*
 * One unit is about a quarter of the buddy, which stands 4.4 tall on y = 0 and faces +z. The
 * sizes are read off a turnaround sheet: front, side, back and 45 degrees.
 */
export const HEAD = { y: 2.74, width: 1.28, height: 0.96, depth: 1.08 } as const
export const HAT = { y: 0.27, z: -0.22, tilt: -31 } as const
export const SHOULDER = { x: 0.5, y: 1.56 } as const
export const HIP = { x: 0.375, y: 0.82 } as const

/** How far the head's front reaches at a place on it. Outside the head it is 0. */
export const headFront = (x: number, y: number) =>
  HEAD.depth * Math.sqrt(Math.max(1 - (x / HEAD.width) ** 2 - (y / HEAD.height) ** 2, 0))

export function headGeometry() {
  const surface = createSurface({ columns: 72, rows: 48, lines: [20, 12], closed: true })
  surface.shape((u, v) => {
    const around = u * Math.PI * 2
    const down = v * Math.PI
    return [
      Math.sin(around) * Math.sin(down) * HEAD.width,
      Math.cos(down) * HEAD.height,
      Math.cos(around) * Math.sin(down) * HEAD.depth,
    ]
  })
  return surface.geometry
}

/**
 * A round beanie in thick ribbed wool: down the dome from the tip, over the fold of the cuff,
 * around its fat edge, and back up inside. A `coarse` one has a quarter of the triangles, which is
 * enough for a small picture.
 */
export const hatGeometry = ({ coarse = false } = {}) =>
  turned(
    [
      [0, 1.5],
      [0.42, 1.45],
      [0.8, 1.28],
      [1.1, 1.02],
      [1.31, 0.72],
      [1.41, 0.46],
      [1.54, 0.36],
      [1.64, 0.14],
      [1.62, -0.1],
      [1.48, -0.28],
      [1.28, -0.28],
      [1.1, -0.06],
      [0.98, 0.2],
    ],
    {
      depth: 0.93,
      lines: [44, 11],
      bend: (y) => 0.26 * Math.max(y / 1.5, 0) ** 1.5,
      knit: { ribs: 44, height: 0.1, stitch: 0.14, coarse },
    },
  )

export const torsoGeometry = () =>
  turned(
    [
      [0, 1.98],
      [0.34, 1.93],
      [0.56, 1.72],
      [0.66, 1.42],
      [0.72, 1.1],
      [0.71, 0.86],
      [0.62, 0.66],
      [0.36, 0.55],
      [0, 0.52],
    ],
    { depth: 0.83, lines: [16, 8] },
  )

/** Hangs down from its joint, like the arm. */
export const legGeometry = () =>
  turned(
    [
      [0, 0.18],
      [0.22, 0.12],
      [0.33, -0.08],
      [0.34, -0.4],
      [0.34, -0.66],
      [0.31, -0.77],
      [0.22, -0.82],
      [0, -0.82],
    ],
    { depth: 1.06, lines: [12, 7] },
  )

export const armGeometry = () =>
  turned(
    [
      [0, 0.2],
      [0.14, 0.14],
      [0.2, 0],
      [0.21, -0.25],
      [0.22, -0.48],
      [0.2, -0.58],
      [0.15, -0.66],
      [0.08, -0.7],
      [0, -0.715],
    ],
    { lines: [10, 7] },
  )
