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
}

const EYE = { x: 0.45, y: 0.13 } as const
const BILL = { y: -0.39, rise: 0.27 } as const
const EYE_RISE = 0.035
/** Thickness of a shut eye, which stays visible as a line. */
const EYE_LINE = 0.085
/** How far the corners between a lid and the side of the eye are rounded. */
const EYE_CORNER = 0.07
const MOUTH_LINE = 0.016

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

/** Height of the bill over the face, from its middle to its edge: a ring with a soft dimple. */
const billRise = (reach: number) =>
  Math.sqrt(Math.max(1 - reach ** 2.6, 0)) * (BILL.rise - 0.07 * Math.exp(-((reach / 0.4) ** 2)))

const billAt = (x: number, y: number, { billWidth, billHeight }: MouthShape) => {
  const reach = Math.min(Math.hypot((x * 2) / billWidth, (y * 2) / billHeight), 1)
  return headFront(x, BILL.y + y) - 0.02 + billRise(reach)
}

export function createBill() {
  const surface = createSurface({ columns: 48, rows: 20, lines: [16, 5], closed: true })
  const shape = (mouth: MouthShape) =>
    surface.shape((u, v) => {
      const angle = u * Math.PI * 2
      // rows crowd towards the edge, where the surface turns away
      const reach = Math.sin((v * Math.PI) / 2)
      const x = Math.sin(angle) * reach * (mouth.billWidth / 2)
      const y = Math.cos(angle) * reach * (mouth.billHeight / 2)
      return [x, BILL.y + y, billAt(x, y, mouth)]
    })
  return { geometry: surface.geometry, shape }
}

export function createMouth() {
  const surface = createSurface({ columns: 32, rows: 8, lines: [1, 1] })
  const shape = (mouth: MouthShape) =>
    surface.shape((u, v) => {
      const across = spread(u)
      const round = Math.sqrt(Math.max(1 - across ** 2, 0))
      const middle = mouth.curve * (across ** 2 - 0.5) + mouth.skew * across
      const top = middle + round * (MOUTH_LINE + mouth.open * 0.35)
      const bottom = middle - round * (MOUTH_LINE + mouth.open * 0.65)
      const x = (across * mouth.width) / 2
      const y = top + (bottom - top) * v
      return [x, BILL.y + y, billAt(x, y, mouth) + 0.006]
    })
  return { geometry: surface.geometry, shape }
}
