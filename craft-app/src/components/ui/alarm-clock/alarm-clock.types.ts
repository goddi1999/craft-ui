import type { ComponentProps } from 'react'

import type { CLOCK_COLORS, CLOCK_LOOKS, CLOCK_STATES, CLOCK_VIEWS } from './alarm-clock.constants'

export type ClockColor = keyof typeof CLOCK_COLORS
export type ClockView = (typeof CLOCK_VIEWS)[number]
export type ClockLook = (typeof CLOCK_LOOKS)[number]
export type ClockState = (typeof CLOCK_STATES)[number]

export type AlarmClockProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The finish. A change blends over. @default 'coral' */
  color?: ClockColor
  /**
   * Where it is seen from. `sheet` shows front, side, back and three quarters at once, as on a
   * modeller's sheet. A change turns the camera there.
   * @default 'angle'
   */
  view?: ClockView
  /**
   * Painted, plain clay, the clay with its mesh drawn on, or `split`: all three next to each
   * other in one picture.
   * @default 'colour'
   */
  look?: ClockLook
  /**
   * What it is doing. A change plays the way there: `apart` pulls every part off, `ticking`
   * steps the second hand once a second, `ringing` swings the hammer between the bells.
   * Back to `whole` undoes it.
   * @default 'whole'
   */
  state?: ClockState
  /** Turns slowly by itself until it is dragged. @default false */
  spin?: boolean
  /** Off, changes happen at once and nothing moves. @default true */
  animated?: boolean
}
