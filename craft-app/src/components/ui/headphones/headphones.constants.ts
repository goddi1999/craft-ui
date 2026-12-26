import { MODEL_LOOKS, MODEL_VIEWS, modelAngles } from '@/components/ui/model-stage'
import { FINISH_COLORS } from '@/lib/colors'

/** One finish: the shell, the lighter plate on each cup, the soft parts, the metal and the fabric. */
export const HEADPHONE_COLORS = {
  coral: {
    shell: FINISH_COLORS.coral,
    plate: '#ee9a86',
    cushion: '#bd4038',
    metal: '#f0b3a0',
    mesh: '#8a322d',
  },
  sand: {
    shell: FINISH_COLORS.sand,
    plate: '#ebdfc6',
    cushion: '#d2bf9b',
    metal: '#c9b48c',
    mesh: '#8c8782',
  },
  slate: {
    shell: FINISH_COLORS.slate,
    plate: '#b6bfca',
    cushion: '#78838f',
    metal: '#d0d5dc',
    mesh: '#5b6571',
  },
  sage: {
    shell: FINISH_COLORS.sage,
    plate: '#b7c8b3',
    cushion: '#7c937a',
    metal: '#dadccf',
    mesh: '#596857',
  },
  midnight: {
    shell: FINISH_COLORS.midnight,
    plate: '#42568a',
    cushion: '#222f52',
    metal: '#bcc5db',
    mesh: '#141c33',
  },
  graphite: {
    shell: FINISH_COLORS.graphite,
    plate: '#50545b',
    cushion: '#2d2f34',
    metal: '#a3a9b1',
    mesh: '#1d1e21',
  },
} as const

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const HEADPHONE_VIEWS = MODEL_VIEWS

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const HEADPHONE_LOOKS = MODEL_LOOKS

/** As worn, cups turned flat, taken apart, or nodding to a beat. */
export const HEADPHONE_STATES = ['whole', 'flat', 'apart', 'playing'] as const

/** Where the camera stands for each single view, in degrees. */
export const HEADPHONE_ANGLES = modelAngles({ turn: 34, lift: 12 })
