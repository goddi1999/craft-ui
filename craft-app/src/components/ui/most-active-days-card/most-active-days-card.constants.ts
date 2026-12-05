// strong ease-out: bars land quickly instead of crawling into place
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// bars rise from the baseline one after another
export const BAR_GROW = 0.6
export const BAR_STAGGER = 0.05

// a bar is never shorter than this share of the chart, so a quiet day stays visible and hoverable
export const MIN_BAR = 0.06

// the quietest bar is this far from the track toward the accent, the busiest un-marked one this far
export const MIX_FLOOR = 0.12
export const MIX_RANGE = 0.4

export const BAR_RADIUS = 10
