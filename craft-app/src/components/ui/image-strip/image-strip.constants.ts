// measured off a 1080 px screen recording at 30 fps; lengths are in % of the strip's width

/** Space between panels and between a panel and its caption. */
export const GAP = 0.9
export const CAPTION_GAP = 0.6
/** Room under the panels for the scroll bar. */
export const BAR_SPACE = 2.4
/** Room above the tallest panel for its caption. */
export const CAPTION_SPACE = 2.6

/** Average panel width as a share of the largest, for turning px of drag into items. */
export const MEAN_SCALE = 0.72

export const TAP_PX = 5
export const DRAG_RESISTANCE = 0.35

/** A flick coasts and slows like a thrown sheet of paper, bouncing softly off the ends. */
export const INERTIA = {
  type: 'inertia',
  power: 0.35,
  timeConstant: 340,
  bounceStiffness: 260,
  bounceDamping: 32,
} as const
export const STEP_SPRING = { type: 'spring', duration: 0.5, bounce: 0 } as const

export const ACCENT = '#e0262f'
