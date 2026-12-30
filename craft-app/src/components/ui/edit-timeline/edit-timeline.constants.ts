import { PALETTE } from '@/lib/colors'

export const EDIT_ENDINGS = ['flat', 'tilt', 'space'] as const

const { pink, sky, green, lavender, amber, turquoise, orchid, coral, blue, orange } = PALETTE

/** Each palette is a run of colours; clips take them in turn and start over at the end. */
export const EDIT_PALETTES = {
  studio: [blue, pink, sky, green, lavender, amber, orchid, turquoise, coral],
  sunset: [PALETTE.plum, PALETTE.cherry, coral, orange, amber, PALETTE.peach, PALETTE.rose],
  ocean: [PALETTE.navy, PALETTE.royal, blue, sky, PALETTE.cyan, turquoise, PALETTE.mint],
  forest: [PALETTE.pine, PALETTE.leaf, PALETTE.moss, PALETTE.avocado, PALETTE.mustard, green],
  paper: [PALETTE.sand, PALETTE.cream, PALETTE.slate, PALETTE.peach, PALETTE.brown, PALETTE.grey],
} as const

/*
 * Timings in seconds, read from the reference frame by frame
 * (https://www.instagram.com/reel/DhfslITobKx/).
 */
/** An empty clip shows up this long before the playhead reaches it. */
export const GHOST_LEAD = 0.42
/** A lit clip starts almost white and has its own colour after this. */
export const FLASH = 0.24
/** The board leans back from here. */
export const TILT_START = 1.85
export const TILT_END = 2.95
/** The clips shrink to their picture, lowest first. */
export const SHRINK_START = 2.75
export const SHRINK_TIME = 0.36
/** The pictures leave the board. */
export const FLY_START = 3
export const FLY_TIME = 0.75
export const STAGGER = 0.026
/** The camera flies through the pictures and lands in front of the last one. */
export const FLIGHT_START = 3.05
export const FLIGHT_TIME = 3.7

/** Where each ending stops, in seconds. */
export const ENDING_TIME = { flat: 1.85, tilt: 2.75, space: 7 } as const
/** How long the last picture stands before a loop starts over. */
export const LOOP_HOLD = 1

/** How long the shutter is open, in seconds, and how many moments make up one picture. */
export const SHUTTER = 0.026
export const SHUTTER_SAMPLES = 8

/* Sizes in track heights. */
export const PER_SECOND = 4.4
export const CLIP_HEIGHT = 0.9
export const PICTURE_WIDTH = (CLIP_HEIGHT * 16) / 9
export const HEADER_WIDTH = 2.1
export const RULER_HEIGHT = 0.8
/** How many track heights the flat view is wide. */
export const VIEW_WIDTH = 14.5
/** The part of the flat view that the monitor takes, from the top. */
export const MONITOR_SHARE = 0.44
