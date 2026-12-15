export type HandGesture = 'point' | 'open' | 'offer' | 'two' | 'touch' | 'aim' | 'reach' | 'pinch'

/** How the surface is drawn: dots in rows, thin contour lines, or a soft lit shell. */
export type HandVariant = 'particles' | 'lines' | 'glow'

/** What the hand does while it holds a gesture. */
export type HandMotion = 'sway' | 'spin' | 'still'

export type HandSide = 'right' | 'left'

type HandStyleProps = {
  variant?: HandVariant
  /** Any CSS colour. Defaults to the text colour the component inherits. */
  color?: string
  /** Share of the dots to draw, 0 to 1. Only affects `particles`. */
  density?: number
  /** Strength of the halo around bright edges, 0 to 2. */
  glow?: number
  className?: string
}

export type ParticleHandProps = HandStyleProps & {
  gesture?: HandGesture
  side?: HandSide
  motion?: HandMotion
  /** Accessible name. Defaults to a description of the gesture. */
  label?: string
}

export type ParticleHandPairProps = HandStyleProps & {
  /** Plays the approach, touch and burst again and again. */
  loop?: boolean
  /** Called each time the fingertips meet. */
  onTouch?: () => void
  label?: string
}
