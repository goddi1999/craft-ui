/**
 * The assistant edge glow: a multicolour light that washes in from the side, settles into a band
 * round the screen edges where it flows and breathes, then fades. Drop it inside any rounded,
 * `relative` screen; it fills it and clips to its corners.
 */
export type SiriGlowProps = {
  /** Show the glow. Turning it on plays the wash; turning it off fades it out. */
  active: boolean
  /** Colours spread round the edge, in order. @default pink, orange, gold, blue, cyan, purple */
  colors?: readonly string[]
  /** Width of the soft band as a share of the shorter side, 0.04–0.3. @default 0.08 */
  thickness?: number
  /** Seconds for the colours to travel once round. @default 6 */
  speed?: number
  /** Called after the fade-out finishes. */
  onExitComplete?: () => void
  className?: string
}
