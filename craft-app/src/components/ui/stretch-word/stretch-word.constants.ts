import type { StretchWordTone, StretchWordVariant } from './stretch-word.types'

/** How long each word stays, in ms. */
export const INTERVAL_MS = 2500

/** The chip pulling to its new width: quick to leave, long to settle, no overshoot. */
export const STRETCH_SPRING = { stiffness: 400, damping: 50 } as const

export const TONE_CLASSES: Record<StretchWordTone, string> = {
  lime: '[--stretch-tone:var(--oklch-lime)]',
  green: '[--stretch-tone:var(--oklch-green)]',
  teal: '[--stretch-tone:var(--oklch-teal)]',
  blue: '[--stretch-tone:var(--oklch-blue)]',
  violet: '[--stretch-tone:var(--oklch-violet)]',
  pink: '[--stretch-tone:var(--oklch-pink)]',
  orange: '[--stretch-tone:var(--oklch-orange)]',
}

export const VARIANT_CLASSES: Record<StretchWordVariant, string> = {
  solid: 'bg-[oklch(var(--stretch-tone))] text-black',
  deep: 'bg-[oklch(from_oklch(var(--stretch-tone))_0.32_calc(c*0.8)_h)] text-[oklch(var(--stretch-tone))]',
}
