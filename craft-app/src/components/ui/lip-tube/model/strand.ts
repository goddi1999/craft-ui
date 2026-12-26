import * as THREE from 'three'

import { createMorphSurface } from './morph-surface'

/*
 * Gloss that hangs from the tip, along -Y with its root at 0. It is thick: it does not drip like
 * water but sinks, and pulls a thread behind it that gets thinner until it breaks.
 */
type Hanging = {
  length: number
  /** Radius of the drop at the end, and of the thread it hangs from. */
  drop: number
  thread: number
}

const ROOT = 0.026
const HANGING_STEPS = 9
const BROKEN_STEPS = 4

/** The drop at the moment the thread breaks. */
export const DROP = { length: 0.34, radius: 0.046 } as const

/** From a film in the opening to a drop on a long thread. */
const hanging: Hanging[] = Array.from({ length: HANGING_STEPS }, (_, index) => {
  const share = index / (HANGING_STEPS - 1)
  return {
    length: THREE.MathUtils.lerp(0.012, DROP.length, share ** 2.1),
    drop: THREE.MathUtils.lerp(0.012, DROP.radius, share ** 0.6),
    thread: THREE.MathUtils.lerp(0.024, 0.0032, share ** 0.8),
  }
})

/** What is left once the drop is gone: the thread shrinks back up into the opening. */
const broken: Hanging[] = Array.from({ length: BROKEN_STEPS }, (_, index) => {
  const share = index / (BROKEN_STEPS - 1)
  const left = (DROP.length - DROP.radius * 2) * (1 - share) ** 1.4
  return { length: 0.012 + left, drop: 0.006 + share * 0.006, thread: 0.0032 + share * 0.02 }
})

/** Where in the shapes the thread is longest, and where it has just broken. */
export const STRAND = { longest: HANGING_STEPS - 1, broken: HANGING_STEPS } as const

const shapeNames = [...hanging, ...broken].map((_, index) => `strand${index}`)
/** The targets by their place in the row. The first shape is the strand at rest, not a target. */
export const STRAND_SHAPES = [null, ...shapeNames.slice(1)]

/** Turns one hanging shape around Y: the thread down to the drop, then the drop's lower half. */
function strandPoints({ length, drop, thread }: Hanging, along = 26, below = 12, around = 24) {
  const middle = Math.max(0.0005, length - drop)
  const outline: [radius: number, y: number][] = []
  for (let i = 0; i <= along; i++) {
    const y = (middle * i) / along
    const root = thread + (ROOT - thread) * Math.exp(-((y / 0.022) ** 1.3))
    const above = Math.min(1, (middle - y) / (drop * 1.7))
    // the top of the drop runs out into the thread, like a pear
    const pear = drop * (1 - above * above) ** 1.5
    outline.push([Math.max(root, Math.hypot(pear, above < 1 ? thread * above : 0)), -y])
  }
  for (let i = 1; i <= below; i++) {
    const angle = (i / below) * (Math.PI / 2)
    outline.push([drop * Math.cos(angle), -middle - drop * Math.sin(angle)])
  }
  return outline.flatMap(([radius, y]) =>
    Array.from({ length: around }, (_, j) => {
      const angle = (j / around) * Math.PI * 2
      return [radius * Math.cos(angle), y, -radius * Math.sin(angle)]
    }).flat(),
  )
}

export function createStrand() {
  const points = [...hanging, ...broken].map((shape) => strandPoints(shape))
  return createMorphSurface({
    across: 24,
    closed: true,
    rest: points[0],
    shapes: Object.fromEntries(points.slice(1).map((shape, i) => [shapeNames[i + 1], shape])),
  })
}
