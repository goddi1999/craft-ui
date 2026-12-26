import { ModelStage } from '@/components/ui/model-stage'

import type { ApplicatorTipProps, TipState } from './lip-tube.types'

const STATE_NAMES: Record<TipState, string> = {
  whole: 'standing still',
  dispense: 'gloss swelling out of its opening',
  drip: 'turned over, dripping gloss',
}

/**
 * The end of the lip gloss tube, close up: the shoulder, the threaded neck and the see-through tip
 * with its bevelled cut and opening. Gloss wells up in the opening, or the tip turns over and a
 * drop pulls a thread, falls and spreads. Colours, looks and views are those of `LipTube`.
 */
export function ApplicatorTip({
  color = 'lemon',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  ...props
}: ApplicatorTipProps) {
  return (
    <ModelStage
      slot="applicator-tip"
      load={() =>
        import('./stage').then(({ createApplicatorTipStage: createStage }) => ({ createStage }))
      }
      describe={`The bevelled tip of a lip gloss tube in ${color}, ${STATE_NAMES[state]}`}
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
