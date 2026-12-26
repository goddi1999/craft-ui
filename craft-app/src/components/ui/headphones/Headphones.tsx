import { ModelStage } from '@/components/ui/model-stage'

import type { HeadphoneState, HeadphonesProps } from './headphones.types'

const STATE_NAMES: Record<HeadphoneState, string> = {
  whole: 'as worn',
  flat: 'with the cups turned flat',
  apart: 'taken apart',
  playing: 'nodding to a beat',
}

/**
 * Over-ear headphones, modelled in three.js from a few swept and turned shapes. Pick a finish, see
 * them from the front, side or back or on a sheet of all views, and show them painted, as clay or
 * with their mesh. The cups swivel flat, every part can be pulled off, and they nod to a beat.
 * Drag them, or use the arrow keys, to turn them.
 */
export function Headphones({
  color = 'coral',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  ...props
}: HeadphonesProps) {
  return (
    <ModelStage
      slot="headphones"
      load={() => import('./stage')}
      describe={`Over-ear headphones in ${color}, ${STATE_NAMES[state]}`}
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
