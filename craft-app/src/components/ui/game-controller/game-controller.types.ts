import type { ModelLook, ModelProps, ModelView } from '@/components/ui/model-stage'

import type { CONTROLLER_COLORS, CONTROLLER_STATES } from './game-controller.constants'

export type ControllerColor = keyof typeof CONTROLLER_COLORS
export type ControllerView = ModelView
export type ControllerLook = ModelLook
export type ControllerState = (typeof CONTROLLER_STATES)[number]

/**
 * `state` plays the way there: `apart` pulls every part off, `playing` moves the sticks, buttons
 * and triggers through a round, `rumble` shakes it in two bursts. Back to `whole` undoes it.
 * `color` is 'graphite' unless it is set.
 */
export type GameControllerProps = ModelProps<ControllerColor, ControllerState>
