import type { ComponentProps, CSSProperties, ReactNode } from 'react'

/** Four 6-digit hex colours (`#rrggbb`), spread across the pill left → right. */
export type ComposerLoaderColors = [string, string, string, string]

export type ComposerLoaderProps = Omit<ComponentProps<'div'>, 'children'> & {
  children: ReactNode
  /** Show the light. Fades in and out — flip it while awaiting a response. @default true */
  active?: boolean
  /** Four `#rrggbb` gradient colours, spread across the pill left → right. */
  colors?: ComposerLoaderColors
  /** Seconds per full lap. @default 4.5 */
  speed?: number
  /** Overall light opacity, 0–1. @default 0.7 */
  intensity?: number
  /** How far the bloom bleeds inward from the rim, px. @default 16 */
  bloom?: number
  /** Bloom layer opacity, 0–1. @default 0.3 */
  bloomStrength?: number
  /** How much of the perimeter the band occupies, degrees (of 360). @default 120 */
  arc?: number
  /** Reverse the travel direction. @default false */
  reverse?: boolean
  /** Corner radius, px. Defaults to a full pill. */
  radius?: number
  /** Width of the crisp line, px; the tight glow scales with it. @default 2.5 */
  line?: number
  /** Draw the wide bloom alone, no line or tight glow. @default false */
  bloomOnly?: boolean
  /** Paint the pill surface behind the light. @default true */
  surface?: boolean
  /** Fade the band's two ends instead of cutting them, 0–1: the fraction that ramps. @default 0 */
  taper?: number
  /** How the light composites over what is beneath, e.g. `screen`. */
  blend?: CSSProperties['mixBlendMode']
  /** Moves the band forward along the lap, as a fraction of the perimeter (0–1). @default 0 */
  offset?: number
}

export type ComposerLoaderBox = { w: number; h: number }
