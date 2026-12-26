import { ModelStage } from '@/components/ui/model-stage'

import type { ClockState, AlarmClockProps } from './alarm-clock.types'

const STATE_NAMES: Record<ClockState, string> = {
  whole: 'at rest',
  apart: 'taken apart',
  ticking: 'ticking',
  ringing: 'ringing',
}

/**
 * A twin-bell alarm clock, modelled in three.js from a few turned shapes. Pick a finish, see it
 * from the front, side or back or on a sheet of all views, and show it painted, as clay or with
 * its mesh. Every part can be pulled off, the second hand ticks, and the hammer rings the bells.
 * Drag it, or use the arrow keys, to turn it.
 */
export function AlarmClock({
  color = 'coral',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  ...props
}: AlarmClockProps) {
  return (
    <ModelStage
      slot="alarm-clock"
      load={() => import('./stage')}
      describe={`A twin-bell alarm clock in ${color}, ${STATE_NAMES[state]}`}
      color={color}
      view={view}
      look={look}
      state={state}
      spin={spin}
      animated={animated}
      {...props}
    />
  )
}
