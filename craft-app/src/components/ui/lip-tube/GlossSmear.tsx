import { ModelStage } from '@/components/ui/model-stage'

import type { GlossSmearProps, SmearState } from './lip-tube.types'

const STATE_NAMES: Record<SmearState, string> = {
  whole: 'lying still',
  swipe: 'drawn out by the tip of the tube',
  shine: 'with a light passing over it',
}

/**
 * The formula itself: one stroke of sheer, high-shine gloss, thick and deep in colour at its
 * dollop and see-through where it runs out. The tip gathers it and draws it again, or a light
 * passes over it. Colours, looks and views are those of `LipTube`.
 */
export function GlossSmear({
  color = 'lemon',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  ...props
}: GlossSmearProps) {
  return (
    <ModelStage
      slot="gloss-smear"
      load={() =>
        import('./stage').then(({ createGlossSmearStage: createStage }) => ({ createStage }))
      }
      describe={`A smear of sheer lip gloss in ${color}, ${STATE_NAMES[state]}`}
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
