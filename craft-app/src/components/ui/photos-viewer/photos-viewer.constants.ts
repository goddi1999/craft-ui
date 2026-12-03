// every size is in cqw of the screen width, measured off a 540 px wide screen recording,
// so the layout keeps the same proportions at any width
export const SYSTEM_BLUE = '#0a7aff'

// a white disc that lifts off white with a hairline and a soft shadow, as in iOS 26
export const GLASS =
  'bg-white/95 shadow-[0_0_0_.5px_rgb(0_0_0/.06),0_.6cqw_2.4cqw_rgb(0_0_0/.08)] backdrop-blur-xl'

export const THUMB_W = 4.1
export const THUMB_GAP = 0.55
// the current photo opens wider in the strip, with a little air on each side
export const THUMB_ACTIVE_W = 6.4
export const THUMB_ACTIVE_MARGIN = 1.1

export const MENU_ITEMS = ['Paste', 'Add Sticker', 'Share…'] as const
export const LONG_PRESS_MS = 450

export const EASE_OUT = [0.22, 1, 0.36, 1] as const
