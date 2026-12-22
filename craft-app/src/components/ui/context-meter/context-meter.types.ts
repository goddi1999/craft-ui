import type { ComponentProps } from 'react'

export type ContextKind = {
  /** Short id, used for the kind's CSS variable (`--k-<id>`). */
  id: string
  name: string
  /** Thousands of tokens it holds. */
  k: number
  /** Any CSS colour, for the Colour tone. */
  hue: string
}

export type ContextMeterStyle = 'Field' | 'Bar'
export type ContextMeterTone = 'Colour' | 'Mono'

export type ContextMeterProps = Omit<ComponentProps<'div'>, 'children' | 'style'> & {
  /** What fills the window. Drawn biggest first, in the order it has before compacting. */
  kinds?: readonly ContextKind[]
  /** The window's size in thousands of tokens. The field draws a dot per thousand. */
  window?: number
  /** Which kind Compact folds, and the size it folds to. */
  compact?: { id: string; k: number }
  /** A field of dots, or one stacked bar. */
  variant?: ContextMeterStyle
  /** The kinds' hues, or strengths of the ink. */
  tone?: ContextMeterTone
  /** Called with the new state each time Compact or Undo is pressed. */
  onCompactChange?: (compact: boolean) => void
  style?: React.CSSProperties
}
