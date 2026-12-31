import { between, easeOut, lerp } from '@/components/ui/text-dna'

import { FIT, HALF_STAGE, LENGTH, type Pass, type Plan } from './logo-blueprint.constants'
import type { BlueprintLogo } from './logo-blueprint.types'

/** Where the logo's 0 0 stands on the stage, its size, and how much of its width is in view. */
export type Pose = { left: number; top: number; scale: number; width: number; pulled: number }

/** Slow, fast, slow: a camera with weight. */
const glide = (share: number) => (share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2)

export const fitScale = (width: number, height: number) =>
  Math.min(FIT.width / width, FIT.height / height)

export function poseAt(frame: number, plan: Plan, logo: BlueprintLogo): Pose {
  const pulled =
    plan.pullAt === undefined
      ? Number(plan.word !== undefined)
      : glide(between(frame, plan.pullAt, plan.pullAt + LENGTH.pull))
  const near = fitScale(logo.markWidth, logo.height)
  const far = fitScale(logo.width, logo.height)
  // the drawing settles by a hair while it is made, so that the stage is never dead
  const settle = 1 + 0.035 * (1 - easeOut(between(frame, 0, 50)))
  const scale = near ** (1 - pulled) * far ** pulled * settle
  // the mark goes from the middle of the stage to its place at the start of the word
  const markX = lerp(0, (logo.markWidth - logo.width) / 2, pulled) * scale
  return {
    left: HALF_STAGE.width / 2 + markX - (logo.markWidth / 2) * scale,
    top: HALF_STAGE.height / 2 - (logo.height / 2) * scale,
    scale,
    width: lerp(logo.markWidth, logo.width, pulled),
    pulled,
  }
}

export const placeOf = ({ left, top, scale }: Pose) =>
  `translate(${left.toFixed(2)} ${top.toFixed(2)}) scale(${scale.toFixed(4)})`

/** Share of an outline that the pen has drawn. */
export const drawnAt = (frame: number, { drawAt, stagger }: Pass, index: number) => {
  const start = drawAt + index * stagger
  return glide(between(frame, start, start + LENGTH.draw))
}

/** The light rises to the right and comes down over the stage. */
const SLOPE = -0.45
const EDGE = { from: -290, to: 830 } as const
export const lightAt = (frame: number, start: number) =>
  lerp(EDGE.from, EDGE.to, between(frame, start, start + LENGTH.light))

const heightAt = (middle: number, x: number) => middle + SLOPE * (x - HALF_STAGE.width / 2)

/** A slanted line across the stage, by the height at which it crosses the middle. */
export const slantPath = (middle: number) =>
  `M-60 ${heightAt(middle, -60).toFixed(2)}L1020 ${heightAt(middle, 1020).toFixed(2)}`

/** Everything on one side of the slanted line. */
export const sidePath = (middle: number, side: 'above' | 'below') => {
  const end = side === 'above' ? -2000 : 2000
  return `${slantPath(middle)}L1020 ${end}L-60 ${end}Z`
}
