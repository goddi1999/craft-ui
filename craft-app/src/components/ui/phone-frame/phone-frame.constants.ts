import { IPHONE_FINISHES } from './phone-frame.finishes'
import type { DynamicIslandSize, PhoneFrameColor } from './phone-frame.types'
import { metalFrom } from './phone-frame.utils'

/** Every finish id, newest first, for pickers and demos. */
export const FRAME_COLOR_NAMES = Object.keys(IPHONE_FINISHES) as PhoneFrameColor[]

/** Frame and button gradients for every finish, built once from its HSL. */
export const FRAME_COLORS = Object.fromEntries(
  FRAME_COLOR_NAMES.map((id) => [id, metalFrom(IPHONE_FINISHES[id].hsl)]),
) as Record<PhoneFrameColor, { gradient: string; button: string }>

/** Lighting for the left rail buttons: warm metals (golds, oranges, desert) get warm shadows. */
export const RAIL_LIGHTING = {
  neutral: {
    beforeShadow:
      'before:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_1px_0_0_rgba(255,255,255,0.15),inset_0_-1px_0_rgba(0,0,0,0.28)]',
    afterClasses: 'after:bg-gradient-to-b after:from-black/50 after:via-black/20 after:to-transparent',
    boxShadow:
      '-1px 0 0 0 rgba(255,255,255,0.16), -2px 3px 5px -1px rgba(0,0,0,0.34), -4px 5px 12px -2px rgba(0,0,0,0.2), inset 1px 0 1px rgba(255,255,255,0.12)',
  },
  gold: {
    beforeShadow:
      'before:shadow-[inset_0_1px_0_rgba(255,228,195,0.5),inset_1px_0_0_rgba(255,240,215,0.3),inset_0_-1px_0_rgba(115,52,18,0.38)]',
    afterClasses:
      'after:bg-gradient-to-b after:from-[rgba(72,36,14,0.58)] after:via-[rgba(72,36,14,0.22)] after:to-transparent',
    boxShadow:
      '-1px 0 0 0 rgba(255,246,225,0.24), -2px 3px 5px -1px rgba(48,24,8,0.34), -4px 5px 12px -2px rgba(80,40,14,0.2), inset 1px 0 1px rgba(255,232,205,0.22)',
  },
} as const

export const POWER_BUTTON_SHADOW =
  '1px 0 0 0 rgba(255,255,255,0.15), 2px 1px 3px -1px rgba(0,0,0,0.25), 3px 2px 6px 0 rgba(0,0,0,0.15), inset -1px 0 1px rgba(255,255,255,0.1)'

export const ISLAND_SIZES: Record<DynamicIslandSize, { width: number; height: number; borderRadius: number }> = {
  default: { width: 110, height: 32, borderRadius: 16 },
  expanded: { width: 280, height: 56, borderRadius: 32 },
  large: { width: 290, height: 120, borderRadius: 32 },
  ultra: { width: 300, height: 180, borderRadius: 36 },
}

export const ISLAND_LABELS: Record<DynamicIslandSize, string> = {
  default: 'Dynamic island, collapsed',
  expanded: 'Dynamic island, expanded',
  large: 'Dynamic island, large',
  ultra: 'Dynamic island, ultra',
}

export const ISLAND_SPRING = { type: 'spring', stiffness: 400, damping: 30 } as const

export const SIGNAL_BARS = [1, 2, 3, 4] as const

export const WAVEFORM_BARS = [8, 18, 12, 12, 17, 24, 15, 20, 16, 21, 14, 18] as const

export const ISLAND_ART =
  'bg-linear-to-br from-pink-500 via-orange-400 to-violet-600 shadow-[inset_0_1px_2px_rgba(255,255,255,0.35)]'

export const PROGRESS_RING_RADIUS = 15
