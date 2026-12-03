import type { RefObject } from 'react'

import type { GLOW_BASE_COLORS } from './siri-glow.constants'

export type SiriGlowColorName = 'rainbow' | keyof typeof GLOW_BASE_COLORS
/** A palette name, or any CSS colour (`#7c3aed`, `oklch(…)`, `var(--brand)`). */
export type SiriGlowColor = SiriGlowColorName | (string & {})

/**
 * The assistant edge glow: light ripples out from the side of the screen, lifting the content as
 * it passes, then settles into a band round the rounded screen edges that drifts and breathes,
 * and fades when it lets go. Drop it inside any rounded, `relative` screen; it fills it and clips
 * to its corners.
 */
export type SiriGlowProps = {
  /** Show the glow. Turning it on plays the ripple; turning it off fades it out. */
  active: boolean
  /**
   * The glow's colour: `rainbow` (the iOS palette), one of the studio colours (`ink` … `sand`),
   * or any CSS colour, which is spread into lighter and deeper steps so it still flows.
   * @default 'rainbow'
   */
  color?: SiriGlowColor
  /** Exact colours round the edge, clockwise from the top. Overrides `color`. */
  colors?: readonly string[]
  /** Resting band width as a share of the shorter side, 0.04–0.3. @default 0.08 */
  thickness?: number
  /** Seconds for the colours to drift once round. @default 10 */
  speed?: number
  /** Where the light starts and ripples out from, as a percentage of the screen. @default { x: 100, y: 35 } */
  origin?: { x: number; y: number }
  /**
   * The screen's content. When given, the ripple passes over a copy of it — brighter, slightly
   * magnified and softened — like light moving under glass. Without it the ripple is light only.
   */
  contentRef?: RefObject<HTMLElement | null>
  /** Called after the fade-out finishes. */
  onExitComplete?: () => void
  className?: string
}
