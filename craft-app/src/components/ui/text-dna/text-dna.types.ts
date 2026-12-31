import type { ComponentProps } from 'react'

import type { PaletteColor } from '@/lib/colors'

/** What every block that moves has in common. */
export type TextMotionProps = {
  /** Runs while the block is on screen. Without it the block waits where it is. */
  play?: boolean
  /** Starts over after a short rest. */
  loop?: boolean
  /** 1 is the speed it was made for. */
  speed?: number
  /** Seconds before it begins. */
  delay?: number
  /** 0 to 1. Takes over from the clock, for example to follow the scroll. */
  progress?: number
}

export type TextAccentProps = {
  /** Colour of caret, block and flash. Without it the theme's primary colour. */
  accent?: PaletteColor
}

/** A block is a `span`: it takes font, size and colour from the text around it. */
export type TextBlockProps = Omit<ComponentProps<'span'>, 'children'> & TextAccentProps & TextMotionProps
