import type { EasingRingsCurve } from './easing-rings.types'

type CurveSpec = {
  label: string
  /** Position over time, 0 → 1. */
  ease: (t: number) => number
  /** Speed over time; the cubic curves peak at 3. */
  speed: (t: number) => number
  /** The curve drawn in a 20×20 icon box. */
  icon: string
}

export const CURVES: Record<EasingRingsCurve, CurveSpec> = {
  linear: {
    label: 'Linear',
    ease: (t) => t,
    speed: () => 1,
    icon: 'M4 16 L16 4',
  },
  'ease-in': {
    label: 'Ease in',
    ease: (t) => t * t * t,
    speed: (t) => 3 * t * t,
    icon: 'M4 16 C11 16 14 12 16 4',
  },
  'ease-out': {
    label: 'Ease out',
    ease: (t) => 1 - (1 - t) ** 3,
    speed: (t) => 3 * (1 - t) ** 2,
    icon: 'M4 16 C6 8 9 4 16 4',
  },
  'ease-in-out': {
    label: 'Ease in-out',
    ease: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
    speed: (t) => (t < 0.5 ? 12 * t * t : 12 * (1 - t) ** 2),
    icon: 'M4 16 C10 16 10 4 16 4',
  },
}

export const CURVE_ORDER: readonly EasingRingsCurve[] = ['linear', 'ease-in', 'ease-out', 'ease-in-out']
/** Speed that maps to the longest, most violet arrow. */
export const MAX_SPEED = 3

export const COLORS = {
  stage: '#111215',
  slow: [51, 225, 230],
  mid: [42, 92, 255],
  fast: [122, 44, 245],
  card: 'rgba(148, 163, 184, 0.30)',
  cardEdge: 'rgba(203, 213, 225, 0.42)',
  floor: 'rgba(255, 255, 255, 0.035)',
  floorEdge: 'rgba(255, 255, 255, 0.09)',
} as const

/** Milliseconds, measured off the reference at 57 fps and tightened slightly. */
export const INTRO = {
  dropStart: 150,
  dropStagger: 70,
  dropDuration: 650,
  turn: 200,
  tiltStart: 1500,
  tiltEnd: 2200,
  sweepStart: 2150,
  sweepEnd: 3550,
  topStart: 2950,
  topEnd: 3750,
  cardOutEnd: 3900,
} as const

export const SWITCH = {
  tiltBackEnd: 450,
  cardIn: 300,
  sweepStart: 350,
  sweepEnd: 1650,
  topStart: 1300,
  topEnd: 2050,
  cardOutEnd: 2100,
} as const

/** Reduced motion: the field cross-fades instead. */
export const FADE_MS = 260

/** Camera pitch: 0 looks across the floor, π/2 straight down. */
/** The reference tilts the floor to an ellipse about half as tall as it is wide. */
export const PITCH_TILTED = 0.5
export const PITCH_TOP = Math.PI / 2
