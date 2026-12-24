import type { ComponentProps } from 'react'

import type {
  HEADPHONE_COLORS,
  HEADPHONE_LOOKS,
  HEADPHONE_STATES,
  HEADPHONE_VIEWS,
} from './headphones.constants'

export type HeadphoneColor = keyof typeof HEADPHONE_COLORS
export type HeadphoneView = (typeof HEADPHONE_VIEWS)[number]
export type HeadphoneLook = (typeof HEADPHONE_LOOKS)[number]
export type HeadphoneState = (typeof HEADPHONE_STATES)[number]

export type HeadphonesProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The finish. A change blends over. @default 'coral' */
  color?: HeadphoneColor
  /**
   * Where it is seen from. `sheet` shows front, side, back and three quarters at once, as on a
   * modeller's sheet. A change turns the camera there.
   * @default 'angle'
   */
  view?: HeadphoneView
  /**
   * Painted, plain clay, the clay with its mesh drawn on, or `split`: all three next to each
   * other in one picture.
   * @default 'colour'
   */
  look?: HeadphoneLook
  /**
   * What it is doing. A change plays the way there: `flat` swivels the cups, `apart` pulls every
   * part off, `playing` nods to a beat. Back to `whole` undoes it.
   * @default 'whole'
   */
  state?: HeadphoneState
  /** Turns slowly by itself until it is dragged. @default false */
  spin?: boolean
  /** Off, changes happen at once and nothing moves. @default true */
  animated?: boolean
}
