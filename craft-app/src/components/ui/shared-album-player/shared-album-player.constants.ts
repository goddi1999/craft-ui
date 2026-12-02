// every size is in cqw of the screen width, measured off a 924 px wide screen recording with the
// status bar cut away (924 × 1905), so the layout keeps the same proportions at any width
export const SCREEN_BG = '#f3f3f3'
// the shared-album buttons are a touch greyer than the Photos ones so they read on the grey screen
export const GLASS_TINT = 'bg-[#e8e8ea]/85'

export const SCRUB_TRACK = '#6c6c70'
export const SCRUB_PLAYED = '#e7e7e9'

// filmstrip: wider thumbs than Photos, and the current clip opens with more air either side
export const THUMB_W = 5.2
export const THUMB_GAP = 0.6
export const THUMB_ACTIVE_W = 7.7
export const THUMB_ACTIVE_MARGIN = 2.8

// how long an image "plays" for when there is no video, in seconds
export const DEFAULT_DURATION = 15
// keyboard steps on the scrubber, in seconds
export const SEEK_STEP = 1
export const SEEK_STEP_LARGE = 5

export const EASE_OUT = [0.22, 1, 0.36, 1] as const
export const POP = { type: 'spring', duration: 0.35, bounce: 0.45 } as const
