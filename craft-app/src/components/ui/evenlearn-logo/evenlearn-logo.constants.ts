import { EVENLEARN } from './evenlearn-logo.paths'
import type { EvenLearnLogoVariant } from './evenlearn-logo.types'

/** Room around the logo for the helper lines, in the units of the logo. */
export const MARGIN = { x: 96, y: 112 } as const

/** Helper lines run this far past the logo, so they fill an svg that is wider than its drawing. */
export const REACH = 3000

/** The slanted lines rise to the right by this much. */
export const SLOPE = 0.45
const SLANT_GAP = 111

export const widthOf = (variant: EvenLearnLogoVariant) =>
  variant === 'mark' ? EVENLEARN.markWidth : EVENLEARN.width

/**
 * Where the slanted lines cross the left edge. The first goes through the top left corner of the
 * logo, the last through its bottom right corner.
 */
export function slantsOf(width: number): number[] {
  const last = EVENLEARN.height + SLOPE * width
  const count = Math.round(last / SLANT_GAP)
  return Array.from({ length: count + 1 }, (_, i) => (last / count) * i)
}

/** Sizes on the screen in px. They stay the same whatever the size of the logo. */
export const LINE = 1
export const POINT = { small: 3.5, large: 6.4, apart: 16 } as const
/** Below this height of the E, the points would hide the letters. */
export const MIN_HEIGHT_FOR_POINTS = 40

/** Milliseconds. */
export const TIMES = {
  lines: 500,
  innerLinesAt: 160,
  /** With helper lines, the pen waits for them. */
  penAfterLines: 260,
  draw: 620,
  markStagger: 130,
  letterStagger: 45,
  fill: 300,
  slide: 700,
  /** Letters start while the E is still on its way. */
  lettersIntoSlide: 350,
} as const
