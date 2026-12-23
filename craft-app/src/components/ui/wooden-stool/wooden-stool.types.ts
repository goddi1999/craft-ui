import type { ComponentProps } from 'react'

import type {
  STOOL_BLUEPRINTS,
  STOOL_LOOKS,
  STOOL_SHAPES,
  STOOL_STATES,
  STOOL_WOODS,
} from './wooden-stool.constants'

export type StoolWood = keyof typeof STOOL_WOODS
export type StoolShape = (typeof STOOL_SHAPES)[number]
export type StoolState = (typeof STOOL_STATES)[number]
export type StoolLook = (typeof STOOL_LOOKS)[number]
export type StoolTheme = keyof typeof STOOL_BLUEPRINTS

export type WoodenStoolProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Four square legs in a frame, or three turned legs on spokes. @default 'classic' */
  shape?: StoolShape
  /** The wood it is made of. @default 'honey' */
  wood?: StoolWood
  /** How strongly the grain shows, 0 to 1. @default 0.35 */
  grain?: number
  /** Height as a share of the seat's width, 0.6 to 2.2. @default 1.2 */
  height?: number
  /**
   * What has happened to it. A change plays the way there: `apart` takes it to pieces, `loaded`
   * drops a heavy weight on it, `broken` makes it collapse. Back to `whole` undoes it.
   * @default 'whole'
   */
  state?: StoolState
  /** Varnished wood, or the lines it is built from. @default 'wood' */
  look?: StoolLook
  /** Paper and ink of the blueprint. @default 'blue' */
  theme?: StoolTheme
  /** Turns slowly by itself until it is dragged. @default false */
  spin?: boolean
  /** Off, changes happen at once and nothing turns. @default true */
  animated?: boolean
}
