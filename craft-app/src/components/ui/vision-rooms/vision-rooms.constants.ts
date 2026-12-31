import type { VisionRoom } from './vision-rooms.types'

export const VISION_ROOMS: readonly { value: VisionRoom; label: string }[] = [
  { value: 'loft', label: 'Loft' },
  { value: 'lagoon', label: 'Lagoon' },
]

/** The blinds of the loft come down, then its lamps go on. Seconds after it was entered. */
export const EVENING = { blinds: [0.6, 5.6], lamps: [3.6, 7] } as const

/** What stands outside the window, and where the camera stands. */
export type RoomLook = {
  /** Sky at the horizon and above, clouds in light and in shade, water, and roofs. */
  colors: readonly [string, string, string, string, string, string]
  /** How much of the sky is clouds, how small they are, and how soft their edges. */
  cover: number
  scale: number
  soft: number
  sea: number
  city: number
  /** Height of the horizon in the picture: 0 is the middle, 1 the top. */
  horizon: number
  /** Height of the eye in metres. */
  eye: number
  /** How much the floor mirrors, and how blurred. */
  shine: number
  blur: number
}

export const LOOKS: Record<VisionRoom, RoomLook> = {
  loft: {
    colors: ['#e3eff4', '#7fb4d8', '#ffffff', '#c8dbe6', '#b8cdd8', '#8c9fae'],
    cover: 0.54,
    scale: 1.5,
    soft: 0.5,
    sea: 0,
    city: 1,
    horizon: 0.06,
    eye: 1.5,
    shine: 0.3,
    blur: 3.4,
  },
  lagoon: {
    colors: ['#86a5ba', '#3f5f7d', '#a9c0cc', '#3d5c78', '#294865', '#33506b'],
    cover: 0.55,
    scale: 1.9,
    soft: 0.4,
    sea: 1,
    city: 0,
    horizon: -0.2,
    eye: 1.35,
    shine: 0.75,
    blur: 2.6,
  },
}
