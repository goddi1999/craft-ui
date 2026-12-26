import * as THREE from 'three'

import { createMorphSurface } from './morph-surface'

type TubeBody = {
  /** Radius where the tube is still round, at the shoulder. */
  radius: number
  /** Radius of the opening the shoulder closes down to. */
  neck: number
  /** Heights of the sealed end, of where the tube is round again, and of the shoulder's top. */
  from: number
  round: number
  to: number
  /** Half the thickness of the sealed end. */
  seal: number
  /** Where along the taper a squeeze presses, 0 at the seal to 1 at the shoulder, and how wide. */
  press: { at: number; reach: number; depth: number }
  rings?: number
  around?: number
}

/** The flat seal opens into the round tube quickly at first, then more and more slowly. */
const OPENING = 1.7
const SHOULDER_RINGS = 8

/**
 * A push along the tube: it is pressed flat from the seal up to `at`, in as many steps. What was
 * in there swells the film just ahead, over `ahead` of the taper.
 */
const PUSH = { at: [0.12, 0.27, 0.42, 0.57, 0.7], edge: 0.09, flat: 0.024, ahead: 0.16, swell: 0.5 }

/** The shapes of the push in order, as the names of their morph targets. */
export const PUSH_SHAPES = PUSH.at.map((_, index) => `push${index}`)

/**
 * One ring of the tube: a round end on each side of two flat faces. The film it is made of does
 * not stretch, so the way round is always as long as the round tube's: pressing it flat by
 * `half` makes it wider. Points are spread evenly along the way round, so that each one is the
 * same spot of the film in every ring.
 */
function ringPoint(share: number, half: number, radius: number, into: THREE.Vector2) {
  const flat = (Math.PI / 2) * (radius - half)
  const quarter = (Math.PI / 2) * half
  const way = share * (4 * quarter + 4 * flat)
  // the right end's upper quarter, the top face, the left end, the bottom face, the last quarter
  if (way < quarter) {
    const angle = way / half
    return into.set(flat + half * Math.cos(angle), half * Math.sin(angle))
  }
  if (way < quarter + 2 * flat) return into.set(flat - (way - quarter), half)
  if (way < 3 * quarter + 2 * flat) {
    const angle = Math.PI / 2 + (way - quarter - 2 * flat) / half
    return into.set(-flat + half * Math.cos(angle), half * Math.sin(angle))
  }
  if (way < 3 * quarter + 4 * flat) return into.set(-flat + (way - 3 * quarter - 2 * flat), -half)
  const angle = (3 * Math.PI) / 2 + (way - 3 * quarter - 4 * flat) / half
  return into.set(flat + half * Math.cos(angle), half * Math.sin(angle))
}

/**
 * The soft body of a squeeze tube, along Y: sealed flat at the bottom, round at the shoulder,
 * closing to the neck. It carries its other shapes as morph targets: `squeeze`, pressed in from
 * front and back in one place, and `PUSH_SHAPES`, pressed flat further and further up.
 */
export function createTubeBody({
  radius,
  neck,
  from,
  round,
  to,
  seal,
  press,
  rings = 30,
  around = 48,
}: TubeBody) {
  /** Every ring as its height, its half thickness, and its radius if it were round. */
  const taper = Array.from({ length: rings + 1 }, (_, index) => {
    const along = index / rings
    const half = THREE.MathUtils.lerp(seal, radius, 1 - (1 - along) ** OPENING)
    return { y: THREE.MathUtils.lerp(from, round, along), half, radius, along }
  })
  const shoulder = Array.from({ length: SHOULDER_RINGS }, (_, index) => {
    const angle = ((index + 1) / SHOULDER_RINGS) * (Math.PI / 2)
    const closing = THREE.MathUtils.lerp(neck, radius, Math.cos(angle))
    return {
      y: THREE.MathUtils.lerp(round, to, Math.sin(angle)),
      half: closing,
      radius: closing,
      along: 1,
    }
  })
  const sections = [...taper, ...shoulder]

  const point = new THREE.Vector2()
  /** Every point, with the taper's half thickness changed by `press`. */
  const shape = (press: (half: number, along: number) => number) =>
    sections.flatMap(({ y, half, radius: ringRadius, along }) => {
      const pressed = along < 1 ? press(half, along) : half
      return Array.from({ length: around }, (_, j) => {
        ringPoint(j / around, pressed, ringRadius, point)
        return [point.x, y, point.y]
      }).flat()
    })
  const bump = (along: number, at: number, reach: number) =>
    Math.exp(-(((along - at) / reach) ** 2))

  const pushes = PUSH.at.map((at, index) => [
    PUSH_SHAPES[index],
    shape((half, along) => {
      const behind = 1 - THREE.MathUtils.smoothstep(along, at - PUSH.edge, at + PUSH.edge)
      const swollen = half + (radius - half) * PUSH.swell * bump(along, at + PUSH.ahead, PUSH.ahead)
      return THREE.MathUtils.lerp(swollen, Math.min(half, PUSH.flat), behind)
    }),
  ])

  return createMorphSurface({
    across: around,
    closed: true,
    rest: shape((half) => half),
    shapes: {
      squeeze: shape(
        (half, along) => half * (1 - press.depth * bump(along, press.at, press.reach)),
      ),
      ...(Object.fromEntries(pushes) as Record<string, number[]>),
    },
  })
}
