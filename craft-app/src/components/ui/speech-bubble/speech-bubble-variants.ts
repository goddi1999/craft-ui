import { cva, type VariantProps } from 'class-variance-authority'
import type { CSSProperties } from 'react'

import { PALETTE, readableOn, STUDIO_COLOR_NAMES } from '@/lib/colors'

type PaletteTone = (typeof STUDIO_COLOR_NAMES)[number]

/*
 * Tailwind needs whole class names, so a hex from the palette cannot be written into a class.
 * A palette tone points the two bubble variables at two tone variables instead, and
 * `speechBubbleToneStyle` sets those inline.
 */
const PALETTE_TONE =
  '[--speech-bubble-bg:var(--speech-bubble-tone-bg)] [--speech-bubble-fg:var(--speech-bubble-tone-fg)]'
const PALETTE_TONES = Object.fromEntries(
  STUDIO_COLOR_NAMES.map((name) => [name, PALETTE_TONE]),
) as Record<PaletteTone, string>

/**
 * Colour system: the theme's own colours by default, or one of the 24 studio colours (ink to
 * sand) from @/lib/colors.
 *
 * Text is white wherever it reaches at least 3:1 contrast (WCAG AA for large, bold text).
 * The ten light tones (orange, amber, green, turquoise, grey, cream, coral, cyan, lime, sand) fall
 * below that with white, so they use ink text instead. Swap their --speech-bubble-fg to white to override.
 *
 * Every tone only sets the two variables the bubble parts read, so a parent can still retint it.
 */
export const speechBubbleVariants = cva('', {
  variants: {
    tone: {
      default: '[--speech-bubble-bg:var(--foreground)] [--speech-bubble-fg:var(--background)]',
      ...PALETTE_TONES,
    },
  },
  defaultVariants: { tone: 'default' },
})

export type SpeechBubbleVariantProps = VariantProps<typeof speechBubbleVariants>
export type SpeechBubbleTone = NonNullable<SpeechBubbleVariantProps['tone']>

// every tone in palette order, for pickers and demos
export const SPEECH_BUBBLE_TONES: readonly SpeechBubbleTone[] = ['default', ...STUDIO_COLOR_NAMES]

/**
 * The inline variables of a palette tone: its colour, and white or ink text on it. Put it in
 * `style` on the element that carries `speechBubbleVariants({ tone })`. `default` needs none.
 */
export function speechBubbleToneStyle(tone?: SpeechBubbleTone | null): CSSProperties | undefined {
  if (!tone || tone === 'default') return undefined
  const background = PALETTE[tone]
  return {
    '--speech-bubble-tone-bg': background,
    '--speech-bubble-tone-fg': readableOn(background),
  } as CSSProperties
}
