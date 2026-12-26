import type { ModelLook, ModelProps, ModelView } from '@/components/ui/model-stage'

import type { SMEAR_STATES, TIP_STATES, TUBE_COLORS, TUBE_STATES } from './lip-tube.constants'

export type TubeColor = keyof typeof TUBE_COLORS
export type TubeView = ModelView
export type TubeLook = ModelLook
export type TubeState = (typeof TUBE_STATES)[number]
export type TipState = (typeof TIP_STATES)[number]
export type SmearState = (typeof SMEAR_STATES)[number]

/**
 * `state` plays the way there. `open` twists the tube out of its cap and turns it nozzle up.
 * `tilt` leans it nozzle down next to the cap. `squeeze` presses out one bead of gloss and puts
 * the tube back, over and over; `push` does the same but flattens the tube from the crimp up.
 * `apart` pulls every part off. Back to `whole` undoes it.
 */
export type LipTubeProps = ModelProps<TubeColor, TubeState>

/**
 * `dispense` lets gloss rise through the tip and swell out of the opening. `drip` turns the tip
 * over, and a drop pulls a thread, falls and spreads. Both loop until the state is `whole`.
 */
export type ApplicatorTipProps = ModelProps<TubeColor, TipState>

/**
 * `swipe` has the tip gather the gloss and draw it out again. `shine` moves a light over it. Both
 * loop until the state is `whole`.
 */
export type GlossSmearProps = ModelProps<TubeColor, SmearState>
