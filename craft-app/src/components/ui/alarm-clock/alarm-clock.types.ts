import type { ModelLook, ModelProps, ModelView } from '@/components/ui/model-stage'

import type { CLOCK_COLORS, CLOCK_STATES } from './alarm-clock.constants'

export type ClockColor = keyof typeof CLOCK_COLORS
export type ClockView = ModelView
export type ClockLook = ModelLook
export type ClockState = (typeof CLOCK_STATES)[number]

/**
 * `state` plays the way there: `apart` pulls every part off, `ticking` steps the second hand once
 * a second, `ringing` swings the hammer between the bells. Back to `whole` undoes it. `color` is
 * 'coral' unless it is set.
 */
export type AlarmClockProps = ModelProps<ClockColor, ClockState>
