import type { BrowPose, EyePose, FacePose, MoodExpression, MoodShape } from './mood-avatar.types'

// the first eleven are the agent bot's main palette, then more of its tones, same hexes
export const MOOD_COLORS = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
  lime: '#8ee000',
  coral: '#f47560',
  lavender: '#c27aff',
  cream: '#f1efe9',
  navy: '#27408b',
} as const

export const SHAPE_CLASS: Record<MoodShape, string> = {
  full: 'rounded-full',
  '2xl': 'rounded-2xl',
}

/** Width of the outline of an eye, and of the brows and the mouth. */
export const OUTLINE = 1.8
export const STROKE = 2.8
/** How far a lowered lid's line runs past the eye, on each side. */
export const LASH = 3

/** Seconds between blinks, and between two plays of an eye motion. */
export const BLINK_S = 4.8
export const MOTION_S = 6.4

const eye = (pose: Partial<EyePose> = {}): EyePose => ({
  rx: 15,
  ry: 15,
  lid: 0,
  lidTilt: 0,
  lower: 0,
  lowerBend: 0,
  pupil: 9,
  look: [0, 0],
  ...pose,
})

const brow = (lift = 24, tilt = 0, bend = 3): BrowPose => ({ lift, tilt, bend })

const both = <T>(pose: T) => [pose, pose] as const

export const MOOD_FACES: Record<MoodExpression, FacePose> = {
  unamused: {
    split: 20,
    y: 50,
    eyes: both(eye({ lid: 0.36, lidTilt: 2, lower: 0.3, pupil: 10.5 })),
    brows: [brow(17, 14), brow(23, -20)],
    mouth: { x: 1, y: 66, width: 5, top: -3, bottom: -3, tilt: 6 },
    motion: 'glance',
  },
  skeptical: {
    split: 20,
    y: 48,
    eyes: both(eye({ lid: 0.46, lidTilt: 1, pupil: 10, look: [3, -2] })),
    brows: [brow(17, -8), brow(25, 14)],
    mouth: { x: 0, y: 70, width: 5, top: -9, bottom: 0, tilt: 0 },
    motion: 'roll',
  },
  smug: {
    split: 20,
    y: 48,
    eyes: both(eye({ lid: 0.48, pupil: 9.5 })),
    brows: [brow(22, -22), brow(25, -22)],
    mouth: { x: 3, y: 69, width: 6, top: 5, bottom: 5, tilt: -20 },
    motion: 'glance',
  },
  pleading: {
    split: 21,
    y: 46,
    eyes: [
      eye({ rx: 16, ry: 16, lower: 0.2, pupil: 11, look: [2, -1] }),
      eye({ rx: 16, ry: 16, lower: 0.2, pupil: 11, look: [-2, -1] }),
    ],
    brows: both(brow(23, -20)),
    mouth: { x: 0, y: 69, width: 7, top: 4, bottom: 4, tilt: 0 },
    motion: 'shiver',
  },
  happy: {
    split: 20,
    y: 48,
    eyes: both(eye({ lower: 0.3, lowerBend: 9, pupil: 10, look: [0, -3] })),
    brows: both(brow(23, 0, 4)),
    mouth: { x: 0, y: 65, width: 9, top: 1, bottom: 18, tilt: 0 },
    motion: 'dilate',
  },
  excited: {
    split: 20,
    y: 46,
    eyes: both(eye({ rx: 16, ry: 17, pupil: 12.5 })),
    brows: both(brow(25, 0, 5)),
    mouth: { x: 0, y: 67, width: 10, top: 0, bottom: 23, tilt: 0 },
    motion: 'dilate',
  },
  angry: {
    split: 19,
    y: 50,
    eyes: both(eye({ lid: 0.34, lidTilt: 20, lower: 0.12, pupil: 7.5, look: [0, 2] })),
    brows: both(brow(16, 26, 1)),
    mouth: { x: 0, y: 72, width: 8, top: -7, bottom: -7, tilt: 0 },
    motion: 'shiver',
  },
  sad: {
    split: 20,
    y: 49,
    eyes: both(eye({ lid: 0.28, lidTilt: -18, pupil: 10, look: [0, 4] })),
    brows: both(brow(20, -24, 2)),
    mouth: { x: 0, y: 73, width: 7, top: -7, bottom: -7, tilt: 0 },
    motion: 'glance',
  },
  surprised: {
    split: 21,
    y: 47,
    eyes: both(eye({ rx: 16, ry: 18, pupil: 5.5 })),
    brows: both(brow(27, 0, 5)),
    mouth: { x: 0, y: 75, width: 4.5, top: -11, bottom: 11, tilt: 0 },
    motion: 'dilate',
  },
  sleepy: {
    split: 20,
    y: 49,
    eyes: both(eye({ lid: 0.62, lidTilt: -3, pupil: 9.5, look: [0, 4] })),
    brows: both(brow(19, -8, 2)),
    mouth: { x: 0, y: 71, width: 3, top: -5, bottom: 5, tilt: 0 },
    motion: 'droop',
  },
  confused: {
    split: 20,
    y: 48,
    eyes: [
      eye({ rx: 16, ry: 17, pupil: 7.5, look: [2, -2] }),
      eye({ rx: 13.5, ry: 13.5, lid: 0.4, lidTilt: 6, pupil: 7.5, look: [2, 1] }),
    ],
    brows: [brow(26, -6, 5), brow(15, 12, 1)],
    mouth: { x: 1, y: 70, width: 6, top: -2, bottom: -2, tilt: -14 },
    motion: 'glance',
  },
  wink: {
    split: 20,
    y: 48,
    eyes: [
      eye({ pupil: 10.5, look: [2, 0] }),
      // the lower lid rises behind the upper one, which leaves a single line
      eye({ ry: 12, lid: 0.62, lidTilt: 6, lower: 0.55, pupil: 9 }),
    ],
    brows: [brow(25, 0, 5), brow(15, 8, 3)],
    mouth: { x: 2, y: 67, width: 8, top: 7, bottom: 7, tilt: -8 },
    motion: 'glance',
  },
}

export const MOOD_EXPRESSIONS = Object.keys(MOOD_FACES) as MoodExpression[]
