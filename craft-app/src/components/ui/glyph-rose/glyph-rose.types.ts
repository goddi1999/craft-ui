import type { ComponentProps } from 'react'

import type { PaletteColor } from '@/lib/colors'

export type GlyphRoseProps = Omit<ComponentProps<'section'>, 'children' | 'color'> & {
  /** The colour of the petals. Dark colours are lifted until they glow on black. @default 'rose' */
  color?: PaletteColor
  /** The colour of stem and leaves. @default 'green' */
  leafColor?: PaletteColor
  /** What the flower is written with. Without it, the code in the panel. */
  text?: string
  /** Shows the code that types itself under the flower. @default true */
  showCode?: boolean
  /** Turns the flower, in degrees. @default 0 */
  turn?: number
  /** Plays while it is on screen. With reduced motion the rose is simply there. @default true */
  autoPlay?: boolean
  /** @default false */
  loop?: boolean
  /** @default 1 */
  speed?: number
}

export type RoseColors = { petals: string; leaves: string }

export type RoseStageHandle = {
  /** How many letters the flower has. */
  total: number
  /** Draws one moment and returns how many letters are in their place. */
  draw: (time: number) => number
  setColors: (colors: RoseColors) => void
  setTurn: (degrees: number) => void
  dispose: () => void
}
