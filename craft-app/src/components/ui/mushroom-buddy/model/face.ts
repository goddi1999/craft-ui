import { MathUtils } from 'three'

import { headFront } from './body'
import { createSurface, type SurfaceAt } from './surface'

/** -1 is the left of the picture, 1 the right. */
export type Side = -1 | 1

/** An eye is a pill, cut by two lids. Lids run from 1, the top of the eye, to -1, the bottom. */
export type EyeShape = {
  width: number
  height: number
  /** How far it has moved from its place, up and to the right. */
  x: number
  y: number
  lid: number
  /** Slope of the upper lid; more than 0 lowers the end next to the bill. */
  lidTilt: number
  lower: number
  /** How far the lower lid arches up, as in a smiling eye. */
  smile: number
}

export type MouthShape = {
  width: number
  /** More than 0 turns the corners up. */
  curve: number
  /** More than 0 lifts the right corner. */
  skew: number
  open: number
  /** Size of the bill around it. */
  billWidth: number
  billHeight: number
  /** How much further the upper lip is raised and the lower lip dropped, as for bared teeth. */
  lift?: number
  drop?: number
  /** How far the mouth has moved to the right inside the bill. */
  shift?: number
}

const EYE = { x: 0.45, y: 0.13 } as const
/** `rim` is the least of the bill left around an open mouth. */
const BILL = { y: -0.4, rise: 0.33, hollow: 0.07, crease: 0.07, rim: 0.09 } as const
const EYE_RISE = 0.035
/** Thickness of a shut eye, which stays visible as a line. */
const EYE_LINE = 0.085
/** How far the corners between a lid and the side of the eye are rounded. */
const EYE_CORNER = 0.07
/** Half the height of a shut mouth. */
const MOUTH_LINE = 0.01

const pill = (x: number) => (1 - Math.abs(x) ** 3.2) ** (1 / 3.2)
/** Even steps around a curve bunch up at its ends, which keeps them round. */
const spread = (u: number) => -Math.cos(u * Math.PI)

export function createEye(side: Side) {
  const surface = createSurface({ columns: 32, rows: 12, lines: [6, 6] })
  const shape = ({ width, height, x, y, lid, lidTilt, lower, smile }: EyeShape) => {
    const [halfWidth, halfHeight] = [width / 2, height / 2]
    const gap = ((lid - lower) * halfHeight) / (2 * EYE_LINE)
    const shut = 1 - MathUtils.clamp(gap, 0, 1)
    const at: SurfaceAt = (u, v) => {
      const across = spread(u)
      const round = pill(across)
      const edge = round * halfHeight
      const corner = EYE_CORNER * (1 - round)
      const arch = lower * halfHeight + smile * (1 - across ** 2)
      const lidAt = lid * halfHeight + lidTilt * across * halfWidth * side - corner
      const line = (EYE_LINE / 2) * round

      const openBottom = Math.min(Math.max(-edge, arch + corner), edge)
      const openTop = Math.max(Math.min(edge, lidAt), openBottom)
      const bottom = MathUtils.lerp(openBottom, arch - line, shut)
      const top = MathUtils.lerp(openTop, arch + line, shut)
      const [px, py] = [side * EYE.x + x + across * halfWidth, EYE.y + y + top + (bottom - top) * v]
      const dome = (1 - (v * 2 - 1) ** 4) * (1 - across ** 4)
      return [px, py, headFront(px, py) + 0.008 + dome * EYE_RISE]
    }
    surface.shape(at)
  }
  return { geometry: surface.geometry, shape }
}

/**
 * The bill is a soft ring, like a doughnut, and the mouth is its hole. Shut, the hole is a crease
 * that the lips sink into; open, they stand around it. `angle` starts at the top, and `t` runs from
 * the mouth at 0 to the outer edge at 1.
 */
const billAt = (angle: number, t: number, mouth: MouthShape): [number, number, number] => {
  const [across, up] = [Math.sin(angle), Math.cos(angle)]
  const middle = mouth.curve * (across ** 2 - 0.5) + mouth.skew * across
  // the lips open no further than the room inside the bill, or they would pass its rim
  const room = mouth.billHeight / 2 - BILL.rim
  const own = (up > 0 ? mouth.lift : mouth.drop) ?? 0
  const gap = Math.min(MOUTH_LINE + mouth.open * (up > 0 ? 0.35 : 0.65) + own * Math.abs(up), room)
  const shift = mouth.shift ?? 0
  const x = MathUtils.lerp((across * mouth.width) / 2 + shift, (across * mouth.billWidth) / 2, t)
  const y = MathUtils.lerp(middle + up * gap, (up * mouth.billHeight) / 2, t)

  const reach = Math.min(Math.hypot((x * 2) / mouth.billWidth, (y * 2) / mouth.billHeight), 1)
  const dome = BILL.rise * Math.sqrt(Math.max(1 - reach ** 2.4, 0))
  const hollow = BILL.hollow * Math.exp(-((t / 0.5) ** 2))
  // the crease fades out towards the corners of the mouth
  const lips = (BILL.crease + Math.min(mouth.open, 0.5) * 0.3) * (0.25 + 0.75 * Math.abs(up))
  const roll = lips * Math.exp(-((t / 0.17) ** 2))
  return [x, BILL.y + y, headFront(x, BILL.y + y) - 0.02 + dome - hollow - roll]
}

/** Mouths this close to each other look the same, so they share one shape. */
const mouthKey = (mouth: MouthShape) =>
  [mouth.width, mouth.curve, mouth.skew, mouth.open, mouth.billWidth, mouth.billHeight]
    .concat(mouth.lift ?? 0, mouth.drop ?? 0, mouth.shift ?? 0)
    .map((value) => Math.round(value * 1000))
    .join()

export function createBill() {
  const surface = createSurface({ columns: 64, rows: 28, lines: [16, 5], closed: true })
  const shape = (mouth: MouthShape) =>
    // rows crowd at both edges, where the surface turns away
    surface.shape(
      (u, v) => billAt(u * Math.PI * 2, (1 - Math.cos(v * Math.PI)) / 2, mouth),
      mouthKey(mouth),
    )
  return { geometry: surface.geometry, shape }
}

/** The dark inside of the mouth, hung between the two lips. */
export function createMouth() {
  const surface = createSurface({ columns: 32, rows: 8, lines: [1, 1] })
  const shape = (mouth: MouthShape) =>
    surface.shape((u, v) => {
      const angle = Math.asin(MathUtils.clamp(spread(u), -1, 1))
      const top = billAt(angle, 0, mouth)
      const bottom = billAt(Math.PI - angle, 0, mouth)
      const depth = mouth.open * 0.4 * Math.cos(angle) * (1 - (v * 2 - 1) ** 2)
      const y = MathUtils.lerp(top[1], bottom[1], v)
      const z = MathUtils.lerp(top[2], bottom[2], v) - depth
      // never so deep that the head shows through
      return [top[0], y, Math.max(z, headFront(top[0], y) + 0.015)]
    }, mouthKey(mouth))
  return { geometry: surface.geometry, shape }
}
