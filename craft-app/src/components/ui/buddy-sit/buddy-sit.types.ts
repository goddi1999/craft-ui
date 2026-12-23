import type { ComponentProps } from 'react'

import type { BuddyColor, BuddyExpression, BuddySkin } from '@/components/ui/mushroom-buddy'
import type { StoolWood } from '@/components/ui/wooden-stool'

export type BuddySitProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** On the stool, or standing in front of it. A change plays the way there. @default true */
  seated?: boolean
  /** Called when it has sat down or stood up and come to rest. */
  onSettled?: (seated: boolean) => void
  /**
   * Holds the sitting down at one frame of the pose sheet, 1 to 44 at 24 a second, instead of
   * playing it. Frames 1, 9, 15, 20, 24, 26, 32 and 44 are its eight drawings.
   */
  frame?: number
  /** How fast it plays: 1 as drawn, 0.25 to study it. @default 1 */
  pace?: number
  /** Colour of the hat and the bill. @default 'amber' */
  color?: BuddyColor
  /** Colour of the head and the body. @default 'ink' */
  skin?: BuddySkin
  /** The face it keeps all the way. @default 'happy' */
  expression?: BuddyExpression
  /** The wood of the stool. @default 'honey' */
  wood?: StoolWood
  /** Off, it is on the stool or in front of it at once, and holds still. @default true */
  animated?: boolean
}
