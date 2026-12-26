import { MODEL_LOOKS, MODEL_VIEWS, modelAngles } from '@/components/ui/model-stage'
import { FINISH_COLORS } from '@/lib/colors'

/** One finish: the case, the dial, the hands and marks, the metal, and the second hand. */
export const CLOCK_COLORS = {
  coral: {
    shell: FINISH_COLORS.coral,
    face: '#f7f1e6',
    hand: '#2b2d31',
    trim: '#e3d3b8',
    accent: FINISH_COLORS.coral,
  },
  mint: {
    shell: FINISH_COLORS.mint,
    face: '#f7f3ea',
    hand: '#2b2d31',
    trim: '#d9dde0',
    accent: '#e0563f',
  },
  butter: {
    shell: FINISH_COLORS.butter,
    face: '#fbf6e8',
    hand: '#3a3226',
    trim: '#d8d2c4',
    accent: '#d2552f',
  },
  sky: {
    shell: FINISH_COLORS.sky,
    face: '#f5f6f8',
    hand: '#243049',
    trim: '#d5dbe4',
    accent: '#e0563f',
  },
  cream: {
    shell: FINISH_COLORS.bone,
    face: '#faf7f0',
    hand: '#2b2d31',
    trim: '#c9b48c',
    accent: FINISH_COLORS.coral,
  },
  graphite: {
    shell: FINISH_COLORS.graphite,
    face: '#e9e6df',
    hand: '#1d1e21',
    trim: '#a3a9b1',
    accent: '#f2b84b',
  },
} as const

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const CLOCK_VIEWS = MODEL_VIEWS

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const CLOCK_LOOKS = MODEL_LOOKS

/** At rest, taken apart, ticking, or ringing. */
export const CLOCK_STATES = ['whole', 'apart', 'ticking', 'ringing'] as const

/** Where the camera stands for each single view, in degrees. */
export const CLOCK_ANGLES = modelAngles({ turn: 30, lift: 12 })
