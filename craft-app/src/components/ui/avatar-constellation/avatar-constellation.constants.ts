import { PALETTE } from '@/lib/colors'

// the whole studio palette
export const CONSTELLATION_COLORS = PALETTE

export const CONSTELLATION_COLOR_NAMES = Object.keys(
  CONSTELLATION_COLORS,
) as (keyof typeof CONSTELLATION_COLORS)[]

/** Diameters of the orbit rings, as a percentage of the stage. */
export const RING_SIZES = [58, 78, 98]
