import type {
  WaveCurve,
  WaveEaseName,
  WaveMotion,
  WaveOrigin,
  WavePalette,
  WaveSettings,
  WaveTint,
} from './wave-transition.types'

/** The longest step between two frames. A slow new page delays the wave; it does not swallow it. */
export const MAX_STEP_MS = 34
/** How long the page is drawn in before the wave leaves, and takes to let go after that. */
export const GATHER_MS = 200
export const LET_GO_MS = 260
/** How long the colour stays on the edges after the front has crossed. */
export const FADE_MS = 750

/** How far the old page runs into the new one along the front, in px. */
export const SOFT = 110
/** Where the page is drawn in most, in px from the trigger. */
export const PULL_RADIUS = 200
/** A wave from the top is part of a large circle: its middle, in screen widths above the edge. */
export const TOP_DISTANCE = 1.1
/**
 * How far above the edge that wave starts, as a share of the shorter side: its colour reaches this
 * far ahead. Nothing of it shows while the page turns, so it is moving when it is first seen.
 */
export const TOP_LEAD = 0.38
/** How long the wave waits for the images of the new page, in ms. */
export const IMAGE_WAIT_MS = 250
/** The most pixels that a picture of the page is taken at. */
export const MOST_PIXELS = 8_000_000

export const EASES: Record<WaveEaseName, WaveCurve> = {
  quint: [0.22, 1, 0.36, 1],
  expo: [0.16, 1, 0.3, 1],
  drawer: [0.32, 0.72, 0, 1],
  'in-out': [0.77, 0, 0.175, 1],
  linear: [0, 0, 1, 1],
}

export const MOTIONS: Record<WaveMotion, WaveSettings> = {
  glass: {
    ease: 'quint',
    duration: 1700,
    pull: 16,
    bend: 36,
    bounce: 0.15,
    blur: 14,
    colour: 0.8,
    dust: 90,
  },
  bouncy: {
    ease: 'quint',
    duration: 1900,
    pull: 28,
    bend: 52,
    bounce: 0.8,
    blur: 8,
    colour: 0.8,
    dust: 140,
  },
  calm: {
    ease: 'drawer',
    duration: 1600,
    pull: 0,
    bend: 14,
    bounce: 0,
    blur: 20,
    colour: 0.55,
    dust: 0,
  },
  sharp: {
    ease: 'expo',
    duration: 1000,
    pull: 12,
    bend: 30,
    bounce: 0,
    blur: 4,
    colour: 0.9,
    dust: 60,
  },
}

/** Without a `motion`. The wave from the top stays flat: a bend there would show its edge. */
export const DEFAULTS: Record<WaveOrigin, WaveSettings> = {
  trigger: MOTIONS.glass,
  top: {
    ease: [0.45, 0.8, 0.8, 1],
    duration: 1400,
    pull: 0,
    bend: 0,
    bounce: 0,
    blur: 9,
    colour: 0.95,
    dust: 0,
  },
}

export const TINTS: Record<WaveTint, WavePalette> = {
  sky: [
    [0.45, 0.85, 1],
    [0.5, 0.71, 1],
    [0.76, 0.66, 1],
    [0.96, 0.76, 0.97],
  ],
  aurora: [
    [0.5, 0.93, 0.55],
    [0.26, 0.8, 0.85],
    [0.35, 0.45, 1],
    [0.72, 0.3, 0.95],
  ],
  ember: [
    [1, 0.82, 0.4],
    [1, 0.55, 0.3],
    [0.97, 0.32, 0.42],
    [0.75, 0.3, 0.8],
  ],
}
