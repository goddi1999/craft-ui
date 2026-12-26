import type { ComponentProps } from 'react'

export type StretchWordTone = 'lime' | 'green' | 'teal' | 'blue' | 'violet' | 'pink' | 'orange'

export type StretchWordVariant = 'solid' | 'deep'

export type StretchWordItem = {
  text: string
  /** Overrides the component's tone for this word. */
  tone?: StretchWordTone
  /** Overrides the component's variant for this word. */
  variant?: StretchWordVariant
}

export type StretchWordProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Take turns in the chip. Renders nothing when empty. */
  words: readonly (string | StretchWordItem)[]
  /** Index of the word showing, when you control it. Wraps around the list. */
  index?: number
  /** Index of the first word when uncontrolled. @default 0 */
  defaultIndex?: number
  /** Called with the next index when the timer changes the word. */
  onIndexChange?: (index: number) => void
  /** Change to the next word by itself. @default true */
  autoPlay?: boolean
  /** How long each word stays, in ms. @default 2500 */
  interval?: number
  /** Colour of words that do not bring their own. @default 'lime' */
  tone?: StretchWordTone
  /** Bright chip with dark text, or dark chip with bright text. @default 'solid' */
  variant?: StretchWordVariant
  /** Stretch to the new width. When off, words just cut. @default true */
  animated?: boolean
  /** Speed of the stretch: 2 is twice as fast. @default 1 */
  speed?: number
}
