import { ModelStage } from '@/components/ui/model-stage'

import type { LipTubeProps, TubeState } from './lip-tube.types'

const STATE_NAMES: Record<TubeState, string> = {
  whole: 'standing on its cap',
  open: 'lifted out of its cap',
  tilt: 'leaning next to its cap, nozzle down',
  squeeze: 'squeezing out a bead of gloss',
  push: 'pressed flat from the crimp up',
  apart: 'taken apart',
}

/**
 * A lip gloss squeeze tube, modelled in three.js from the numbers of its drawing: a round tube
 * pressed flat into a ribbed seal, a threaded neck, a clear bevelled tip and a cap. Pick a finish,
 * see it from the front, side or back or on a sheet of all views, and show it painted, as clay
 * or with its mesh. It twists out of its cap, leans next to it, squeezes out a bead of gloss or is
 * pressed flat from the crimp up, and comes apart. Drag it, or use the arrow keys, to turn it.
 */
export function LipTube({
  color = 'lemon',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  ...props
}: LipTubeProps) {
  return (
    <ModelStage
      slot="lip-tube"
      load={() =>
        import('./stage').then(({ createLipTubeStage: createStage }) => ({ createStage }))
      }
      describe={`A lip gloss tube in ${color}, ${STATE_NAMES[state]}`}
      // it is taller than wide: three strips side by side would all miss it
      split="rows"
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
