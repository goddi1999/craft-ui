// read from the reference at 30 fps: the green outline and the check land between two frames,
// so selection is a colour change, not a movement
export const SELECT_DURATION = 0.15
// the Buy button opens the space under the row rather than popping in
export const BUY_REVEAL = 0.24
export const SHEET_IN = { type: 'spring', duration: 0.42, bounce: 0.08 } as const
export const SHEET_OUT = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const LOADING_MS = 650
export const PROCESSING_MS = 1400
// the success check holds before the sheet slides away
export const PAID_HOLD_MS = 900

export const PICK_GREEN = '#10a861'
