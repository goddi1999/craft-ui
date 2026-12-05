import type { ComposerLoaderColors } from './composer-loader.types'

export const DEFAULT_COLORS: ComposerLoaderColors = ['#5eead4', '#46baec', '#e633a4', '#00faa7']

/** Measured size before the first ResizeObserver tick. */
export const INITIAL_BOX = { w: 640, h: 52 }

/** Copies per layer when tapering: one staircase step each, melted by the blur. */
export const TAPER_STEPS = 14

/** Blur radii of the wide bloom and the tight glow, px. */
export const BLOOM_BLUR = 14
export const GLOW_BLUR = 6

/** Fade of the whole effect when `active` flips. */
export const FADE_MS = 450
