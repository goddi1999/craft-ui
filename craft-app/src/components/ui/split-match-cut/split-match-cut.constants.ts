// a match cut reads as one movement handed from shot to shot: the next shot slides in from the
// right edge to the seam, both halves hold side by side, then the seam wipes left and the new
// shot takes the whole frame before the following one arrives
export const ENTER_DURATION = 0.6
export const HOLD_MS = 1400
export const HANDOVER_DURATION = 0.55
// the full frame of the new shot holds a beat before the next one slides in
export const REST_MS = 250
// reduced motion: no wipes, the pair just changes, slower
export const REDUCED_HOLD_MS = 2600

// strong ease-out for the arrival, strong ease-in-out for the wipe across the frame
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

export const DEFAULT_SEAM = 0.5
// keyboard step for the seam, as a fraction of the width
export const SEAM_STEP = 0.02
