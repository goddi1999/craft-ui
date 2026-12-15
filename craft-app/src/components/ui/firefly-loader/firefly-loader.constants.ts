/** The app's accent tokens (`--oklch-*`). */
export const FIREFLY_COLORS = [
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'orange',
  'pink',
] as const

export const COUNT = 4
export const SIZE = 26
export const DURATION = 1.5

/** Distance between two dots, in dot diameters. */
export const GAP = 2.32
/** How far the firefly flies past the end dots, in gaps. */
export const OVERSHOOT = 0.15
/** How much a dot swells with the firefly right on it. */
export const SWELL = 0.27
/** How far from a dot the firefly starts to swell it, in gaps. */
export const REACH = 0.4
/** Blur of the goo filter, in dot diameters. */
export const GOO = 0.31
/** Points sampled along one pass for the swelling. */
export const SAMPLES = 36

/** cubic-bezier of a sine wave, for a firefly that slows into each end. */
export const SINE = [0.37, 0, 0.63, 1] as const
