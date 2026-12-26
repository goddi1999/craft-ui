import { MODEL_LOOKS, MODEL_VIEWS, modelAngles } from '@/components/ui/model-stage'
import { FINISH_COLORS } from '@/lib/colors'

/** One finish: the shell, the face buttons, the rubber of the sticks, and the trim. */
export const CONTROLLER_COLORS = {
  graphite: { shell: FINISH_COLORS.graphite, button: '#5d626b', stick: '#1c1d20', trim: '#7d838c' },
  bone: { shell: FINISH_COLORS.bone, button: '#e0704f', stick: '#2b2d31', trim: '#bdb7a8' },
  coral: { shell: FINISH_COLORS.coral, button: '#f3d9c8', stick: '#5a1f1b', trim: '#ee9a86' },
  slate: { shell: FINISH_COLORS.slate, button: '#e8ecf1', stick: '#3d4651', trim: '#b6bfca' },
  sage: { shell: FINISH_COLORS.sage, button: '#f0ead8', stick: '#3f4b3e', trim: '#b7c8b3' },
  midnight: { shell: FINISH_COLORS.midnight, button: '#f2b84b', stick: '#141c33', trim: '#5b6fa3' },
} as const

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const CONTROLLER_VIEWS = MODEL_VIEWS

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const CONTROLLER_LOOKS = MODEL_LOOKS

/** At rest, taken apart, played, or rumbling. */
export const CONTROLLER_STATES = ['whole', 'apart', 'playing', 'rumble'] as const

/** Where the camera stands for each single view, in degrees. */
export const CONTROLLER_ANGLES = modelAngles({ turn: 32, lift: 16 })
