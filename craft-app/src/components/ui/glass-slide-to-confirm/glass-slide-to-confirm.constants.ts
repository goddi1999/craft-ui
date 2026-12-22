import type { GlassSlideSize } from './glass-slide-to-confirm.types'

/** Track height in px, the gap round the thumb, and the label size per size. */
export const SIZES: Record<GlassSlideSize, { height: number; pad: number; text: string }> = {
  md: { height: 56, pad: 4, text: 'text-base' },
  lg: { height: 64, pad: 5, text: 'text-lg' },
  xl: { height: 96, pad: 6, text: 'text-xl' },
}

// past this share of the track a release confirms; short of it the thumb springs back
export const CONFIRM_AT = 0.9
// how much the glass magnifies the label behind it
export const LENS_ZOOM = 1.28
// the thumb swells a little while held, like a drop lifting off the track
export const HELD_SCALE = 1.06

export const THUMB_SPRING = { type: 'spring', stiffness: 520, damping: 38 } as const
export const SETTLE_SPRING = { type: 'spring', stiffness: 300, damping: 30 } as const
