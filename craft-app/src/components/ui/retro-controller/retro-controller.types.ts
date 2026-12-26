import type { ComponentProps } from 'react'

import type {
  RETRO_CONTROLLER_BODIES,
  RETRO_CONTROLLER_BUTTON_SETS,
  RETRO_CONTROLLER_BUTTONS,
  RETRO_CONTROLLER_TOKENS,
  RETRO_CONTROLLER_VIEWS,
} from './retro-controller.constants'

export type RetroControllerBody = (typeof RETRO_CONTROLLER_BODIES)[number]
export type RetroControllerButtonSet = (typeof RETRO_CONTROLLER_BUTTON_SETS)[number]
export type RetroControllerView = (typeof RETRO_CONTROLLER_VIEWS)[number]
export type RetroControllerButton = (typeof RETRO_CONTROLLER_BUTTONS)[number]

/** One colour per material, as `rgb()` strings read from the tokens. */
export type RetroControllerPaint = Record<keyof typeof RETRO_CONTROLLER_TOKENS, string>

export type RetroControllerProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The shell colour. A change blends over. @default 'bone' */
  body?: RetroControllerBody
  /** The colours of the four face buttons. @default 'classic' */
  buttons?: RetroControllerButtonSet
  /**
   * Where it is seen from: `front` straight on, `tilted` lying on the table, `apart` tilted with
   * every part lifted off the shell.
   * @default 'front'
   */
  view?: RetroControllerView
  /** Buttons held down from outside, on top of the ones under the pointer. */
  pressed?: readonly RetroControllerButton[]
  /** A button went down: by pointer, by keyboard or by a screen reader. */
  onPress?: (button: RetroControllerButton) => void
  /** A button held by the pointer came up again. */
  onRelease?: (button: RetroControllerButton) => void
  /** Names for screen readers. `select` and `start` are printed under the two pills as well. */
  labels?: Partial<Record<RetroControllerButton, string>>
  /** The words printed at the top of the shell. @default 'Craft Pad' */
  wordmark?: string
  /** Off, changes happen at once and the pad does not lean towards the pointer. @default true */
  animated?: boolean
}
