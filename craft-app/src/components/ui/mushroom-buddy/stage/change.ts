import type { DrawingKind } from '../drawing/drawing.constants'
import type { BuddyColor, BuddyExpression, BuddyEyeColor, BuddySkin } from '../mushroom-buddy.types'
import { paletteOf, SURFACE_NAMES, type SurfaceName } from './materials'

/** Everything that makes a buddy this buddy. */
export type Character = {
  color: BuddyColor
  skin: BuddySkin
  eyeColor: BuddyEyeColor
  expression: BuddyExpression
}

export type Change = { kind: DrawingKind; surfaces: readonly SurfaceName[] }

/** The surfaces that get another colour: a hat takes the bill along, and a skin sometimes the eyes. */
function repainted(before: Character, next: Character) {
  const [from, to] = [before, next].map((look) => paletteOf(look.color, look.skin, look.eyeColor))
  return SURFACE_NAMES.filter((name) => !from[name].equals(to[name]))
}

/**
 * What there is to draw between two looks. Two of hat, skin and mood at once make somebody else, who
 * is drawn from the start. A new mood alone is acted, not drawn.
 */
export function changeBetween(before: Character, next: Character): Change | null {
  const surfaces = repainted(before, next)
  if (surfaces.length === 0) return null
  const differences = (['color', 'skin', 'expression'] as const).filter(
    (key) => before[key] !== next[key],
  )
  return differences.length > 1
    ? { kind: 'character', surfaces: SURFACE_NAMES }
    : { kind: 'part', surfaces }
}
