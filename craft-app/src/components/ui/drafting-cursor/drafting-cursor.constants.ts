import { CHART_COLOR_NAMES, pickColors } from '@/lib/colors'

/** The main colours and the chart tones, from @/lib/colors. */
export const DRAFTING_COLORS = pickColors(CHART_COLOR_NAMES)

// a press has to travel this far before it counts as a drag instead of a click
export const DRAG_THRESHOLD = 3

// where the chip sits relative to the pointer, flipped near the right/bottom edge
export const CHIP_OFFSET = 16
// pill distance from the middle of the measure line
export const PILL_OFFSET = 30
// space between a guide and its label
export const GUIDE_LABEL_OFFSET = 9
export const ARC_RADIUS = 14
export const ARROW = 6
export const PIN_ARM = 5

// fades measured on the reference at 25 fps
export const EASE_OUT = 'cubic-bezier(0.33, 1, 0.68, 1)'
// a soft in-out: the reference fade is close to linear through the middle
export const EASE_IN_OUT = 'cubic-bezier(0.37, 0, 0.63, 1)'
export const PRESENCE_IN_MS = 300
export const PRESENCE_OUT_MS = 250
export const CHIP_IN_MS = 300
// the chip comes back a beat after a release
export const CHIP_IN_DELAY_MS = 20
export const CHIP_OUT_MS = 110
export const MEASURE_FADE_MS = 520
export const PIN_IN_MS = 160
export const PIN_FADE_MS = 400

// the pointer was away for ~1.6 s twice in the reference without autoplay kicking in
export const AUTOPLAY_IDLE_MS = 2500
// one autoplay loop: glide, drag a measurement, glide, drop a pin
export const AUTOPLAY_LOOP_MS = 7000
