import type { ClipPathTabsDensity } from './clip-path-tabs.types'

// read from the reference at 30 fps: the blue pill leaves on the frame after the click and is
// ~95% of the way there 5 frames later, then eases in for 2 more (≈230 ms), strong ease-out.
// Both can be changed from outside with --clip-tabs-duration and --clip-tabs-ease.
export const MOVE_DURATION_MS = 240

/** Height of a tab, and the width of one that shows only its icon. */
export const TAB_SIZE = 36
/** Space between two tabs. */
export const TAB_GAP = 4

/** Sizes in px. The widths are worked out from these, so the pill knows where a tab will end up. */
export const TAB_METRICS: Record<
  ClipPathTabsDensity,
  { pad: number; gap: number; icon: number; text: string }
> = {
  default: { pad: 14, gap: 8, icon: 17, text: 'text-[15px]' },
  compact: { pad: 12, gap: 6, icon: 16, text: 'text-sm' },
}
