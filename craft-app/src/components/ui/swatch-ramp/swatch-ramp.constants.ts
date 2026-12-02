// read off the reference's config panel: threshold 120, tilt −5°, 12 steps
export const THRESHOLD = 120
export const TRAVEL = 88
export const ROTATE = -5
export const STRIP_HEIGHT = 64
export const STEP = 52
// each card is about 3.6 steps wide, so the next one covers most of it
export const CARD_STEPS = 3.6
// the extra card height hidden under the strip, so a tilted card never shows its bottom edge
export const CARD_SLACK = 28

// a lift is a retargeting hover, so a transition with a strong ease-out (the reference used
// power2.out) that picks up from wherever the card is
export const LIFT_TRANSITION =
  'transform 320ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms ease'
