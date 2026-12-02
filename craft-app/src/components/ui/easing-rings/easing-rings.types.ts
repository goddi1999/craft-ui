export type EasingRingsCurve = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out'

/**
 * An easing visualiser on a dark stage. Arrows drop onto a radius using the chosen curve, the
 * camera tilts the floor into an ellipse, and a card shaped like the curve's speed sweeps round
 * once, leaving a radial field of arrows behind it: time runs from the rim to the centre and
 * each arrow's length and colour (cyan → blue → violet) is the speed at that moment. Picking
 * another curve sweeps the card round again and re-colours the field behind it.
 */
export type EasingRingsProps = {
  /** Curve selected first. @default 'ease-out' */
  defaultCurve?: EasingRingsCurve
  /** Play the full intro once the stage scrolls into view. @default true */
  autoPlay?: boolean
  /** Number of spokes around the disc. @default 56 */
  spokes?: number
  /** Number of arrows on each spoke (time samples). @default 11 */
  rings?: number
  /** Multiplies every duration; 2 plays at half speed. @default 1 */
  slowdown?: number
  /** Called when a curve is picked. */
  onCurveChange?: (curve: EasingRingsCurve) => void
  className?: string
}
