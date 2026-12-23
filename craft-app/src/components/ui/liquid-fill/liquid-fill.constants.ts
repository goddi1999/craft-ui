import { CHARGE_COLORS } from '@/components/ui/charge-card'
import type { EaseChoice } from '@/components/ui/ease-visualizer'

import type { LiquidColor, LiquidDirection, LiquidShape, ShapeGeometry } from './liquid-fill.types'

export const LIQUID_COLOR_NAMES = Object.keys(CHARGE_COLORS) as LiquidColor[]

export const FILL_SECONDS = 2
export const FILL_EASE: EaseChoice = { family: 'power2', type: 'out' }

export const LIQUID_SHAPES = ['circle', 'pill'] as const

export const LIQUID_DIRECTIONS = ['up', 'right'] as const

export const SHAPES: Record<LiquidShape, ShapeGeometry> = {
  circle: { width: 100, fontSize: 22 },
  pill: { width: 320, fontSize: 34 },
}

export const DEFAULT_DIRECTION: Record<LiquidShape, LiquidDirection> = {
  circle: 'up',
  pill: 'right',
}

/** As long as a circle is wide; a surface longer than that gets calmer waves. */
export const WAVE = { length: 100, height: 3.4 } as const
export const LONG_WAVE = { length: 160, height: 5 } as const

/**
 * Units per second while the level moves. The waves run against each other, the front one
 * twice as fast, so the pale one keeps showing up in another place.
 */
export const WAVE_SPEED = { front: -100 / 0.65, back: 100 / 1.23 } as const

/** At rest the surface only sways: shares of the full speed and height. */
export const CALM = { speed: 0.28, height: 0.5 } as const

/** Percent per second from which on the surface is fully stirred up. */
export const STIRRED_FROM = 15
/** Seconds in which it gets stirred up, and in which it calms down again. */
export const STIR_SECONDS = { up: 0.12, down: 0.9 } as const
