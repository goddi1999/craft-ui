import type { ComponentProps } from 'react'

import type {
  CONTROLLER_COLORS,
  CONTROLLER_LOOKS,
  CONTROLLER_STATES,
  CONTROLLER_VIEWS,
} from './game-controller.constants'

export type ControllerColor = keyof typeof CONTROLLER_COLORS
export type ControllerView = (typeof CONTROLLER_VIEWS)[number]
export type ControllerLook = (typeof CONTROLLER_LOOKS)[number]
export type ControllerState = (typeof CONTROLLER_STATES)[number]

export type GameControllerProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The finish. A change blends over. @default 'graphite' */
  color?: ControllerColor
  /**
   * Where it is seen from. `sheet` shows front, side, back and three quarters at once, as on a
   * modeller's sheet. A change turns the camera there.
   * @default 'angle'
   */
  view?: ControllerView
  /**
   * Painted, plain clay, the clay with its mesh drawn on, or `split`: all three next to each
   * other in one picture.
   * @default 'colour'
   */
  look?: ControllerLook
  /**
   * What it is doing. A change plays the way there: `apart` pulls every part off, `playing`
   * moves the sticks, buttons and triggers through a round, `rumble` shakes it in two bursts.
   * Back to `whole` undoes it.
   * @default 'whole'
   */
  state?: ControllerState
  /** Turns slowly by itself until it is dragged. @default false */
  spin?: boolean
  /** Off, changes happen at once and nothing moves. @default true */
  animated?: boolean
}
