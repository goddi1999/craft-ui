// every size is in cqw of the card width, measured off a 388 px wide card in the reference frame
export const PILL_BG = '#f2f2f2'
export const INK = '#0f0f0f'
export const MUTED_INK = '#606060'

// the subscribe pill re-sizes to its new label: a short critically-damped spring, no bounce
export const MORPH = { type: 'spring', duration: 0.32, bounce: 0 } as const
// the like icon pops when it fills, the only playful bit
export const POP = { type: 'spring', duration: 0.35, bounce: 0.45 } as const
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// subtitles sit on the footage, so they get a soft dark halo instead of a box
export const SUBTITLE_SHADOW = '0 0 .35em rgb(0 0 0 / .65), 0 .06em .12em rgb(0 0 0 / .6)'
