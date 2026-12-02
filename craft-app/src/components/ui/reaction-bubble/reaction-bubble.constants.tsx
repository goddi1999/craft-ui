import { CrownGlyph, FlameGlyph, ToastGlyph } from './reaction-bubble-icons'
import type { Reaction } from './reaction-bubble.types'

export const REACTIONS: Reaction[] = [
  { id: 'flame', label: 'Flame', icon: <FlameGlyph /> },
  { id: 'crown', label: 'Crown', icon: <CrownGlyph /> },
  { id: 'toast', label: 'Toast', icon: <ToastGlyph /> },
]

export const BUBBLE_PURPLE = '#9a8cf7'

// the new icon lands with a little overshoot, as in the reference (about 3 frames at 30 fps
// through the blob, then a wobble)
export const ICON_IN = { type: 'spring', duration: 0.34, bounce: 0.32 } as const
export const ICON_OUT = { duration: 0.18, ease: [0.23, 1, 0.32, 1] } as const
export const BUBBLE_IN = { type: 'spring', duration: 0.4, bounce: 0.25 } as const
