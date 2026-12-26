import { ModelStage } from '@/components/ui/model-stage'

import type { ControllerState, GameControllerProps } from './game-controller.types'

const STATE_NAMES: Record<ControllerState, string> = {
  whole: 'at rest',
  apart: 'taken apart',
  playing: 'being played',
  rumble: 'rumbling',
}

/**
 * A game controller, modelled in three.js from a few rounded and turned shapes. Pick a finish, see
 * it from the front, side or back or on a sheet of all views, and show it painted, as clay or with
 * its mesh. Every part can be pulled off, the sticks and buttons can play a round, and it rumbles.
 * Drag it, or use the arrow keys, to turn it.
 */
export function GameController({
  color = 'graphite',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  ...props
}: GameControllerProps) {
  return (
    <ModelStage
      slot="game-controller"
      load={() => import('./stage')}
      describe={`A game controller in ${color}, ${STATE_NAMES[state]}`}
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
