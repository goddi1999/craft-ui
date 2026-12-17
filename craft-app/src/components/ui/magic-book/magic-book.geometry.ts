import { COVER, PAGE } from './magic-book.constants'
import type { BookPose } from './magic-book.types'

export type Point = readonly [number, number, number]

/** Distance from the eye to the book, in page widths. */
const EYE = 6.5

/** A leaf cut along its width: where it is, and which way it faces. The spine runs along y. */
export type Rib = { s: number; x: number; z: number; nx: number; nz: number }

/** Where a leaf is cut: closer together near the spine, where its colour changes fastest. */
const cut = (i: number, steps: number) => (i / steps) ** 1.5

/** Follows the leaf from the spine outwards. Its length never changes, however it bends. */
export function ribsOf(pose: BookPose, index: number, steps: number): Rib[] {
  const rest = pose.angle(index, 0)
  const over = (1 - Math.cos(Math.min(Math.PI, rest))) / 2
  // on the right the stack counts up, on the left it counts down
  const level = index * (1 - over) + (COVER - index) * over - COVER / 2
  const reach = index === 0 || index === COVER ? PAGE.width * 1.035 : PAGE.width
  let x = 0
  let z = level * PAGE.gap
  return Array.from({ length: steps + 1 }, (_, i) => {
    const s = cut(i, steps)
    const angle = pose.angle(index, s)
    if (i > 0) {
      const before = cut(i - 1, steps)
      const middle = pose.angle(index, (before + s) / 2)
      x += Math.cos(middle) * reach * (s - before)
      z += Math.sin(middle) * reach * (s - before)
    }
    return { s, x, z, nx: -Math.sin(angle), nz: Math.cos(angle) }
  })
}

export type View = {
  /** Book space to screen, in px. */
  project: (x: number, y: number, z: number) => readonly [number, number]
  /** Direction in book space to direction in front of the eye: x right, y up, z to the viewer. */
  face: (x: number, y: number, z: number) => Point
  /** Whether the viewer looks at the front of a leaf at this rib. */
  sees: (rib: Rib) => boolean
  /** The viewer is on the spine's side of the book. */
  fromSpine: boolean
}

export function viewOf(pose: BookPose, width: number, height: number, unit: number): View {
  const [ct, st] = [Math.cos(pose.turn), Math.sin(pose.turn)]
  const [cl, sl] = [Math.cos(pose.lift), Math.sin(pose.lift)]
  const [cr, sr] = [Math.cos(pose.roll), Math.sin(pose.roll)]
  const wide = 1 / Math.sqrt(pose.squash)

  const face = (x: number, y: number, z: number): Point => {
    const x1 = x * ct + z * st
    const z1 = z * ct - x * st
    const y2 = y * cl + z1 * sl
    const z2 = z1 * cl - y * sl
    return [x1 * cr + y2 * sr, y2 * cr - x1 * sr, z2]
  }
  const place = (x: number, y: number, z: number): Point => {
    const [a, b, c] = face(x + pose.x, y, z)
    return [a * wide, b * pose.squash + pose.y, c * wide]
  }
  // the eye, in book space
  const eye = { x: EYE * face(1, 0, 0)[2] - pose.x, z: EYE * face(0, 0, 1)[2] }
  return {
    face,
    sees: ({ x, z, nx, nz }) => (eye.x - x) * nx + (eye.z - z) * nz > 0,
    fromSpine: eye.x < 0,
    project: (x, y, z) => {
      const [a, b, c] = place(x, y, z)
      const scale = (unit * EYE) / (EYE - c)
      return [width / 2 + a * scale, height / 2 - b * scale]
    },
  }
}
