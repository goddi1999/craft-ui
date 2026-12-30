import type { ComponentProps, ReactNode } from 'react'

import type { ScratchCardTone } from './scratch-card.tones'

export type ScratchCardProps = Omit<ComponentProps<'div'>, 'onCopy' | 'children'> & {
  /** What is under the foil. */
  code: string
  /** The name next to the mark. */
  brand?: ReactNode
  /** Replaces the clover. */
  mark?: ReactNode
  /** The colour of the card: its own five or any palette colour. @default 'blue' */
  tone?: ScratchCardTone
  /** Over the foil. @default 'Scratch to reveal your code' */
  hint?: string
  /** Over the code. @default 'Your code' */
  revealedHint?: string
  /** How much has to be scratched before the rest goes by itself, 0 to 1. @default 0.6 */
  threshold?: number
  /** Width of the brush, in px. @default 30 */
  brush?: number
  /** Shows the button that lays the foil on again. @default true */
  canReset?: boolean
  onReveal?: () => void
  onCopy?: (code: string) => void
}
