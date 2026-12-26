import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import type { GlowTone } from '@/lib/colors'

import type { GLOW_VARIANTS } from './glow-reveal.constants'

export type GlowVariant = (typeof GLOW_VARIANTS)[number]

export type GlowStageProps = ComponentPropsWithoutRef<'div'> & {
  /** How the light moves. @default 'sweep' */
  variant?: GlowVariant
  /** Colour of the light. @default 'azure' */
  tone?: GlowTone
  /** 1 is the measured tempo, 0.5 is half of it. @default 1 */
  speed?: number
  /** Change it to play the whole page again. */
  playKey?: number
  children: ReactNode
}

export type GlowRevealProps = ComponentPropsWithoutRef<'div'> & {
  /** Which row of the page it is in. Rows start 600 ms apart, and fractions are allowed. @default 0 */
  row?: number
  /** Its place in the row. The light of each neighbour starts 150 ms later. @default 0 */
  item?: number
  /** Change it to play this block alone, at once. */
  playKey?: number
  children: ReactNode
}

/** A block's place on its stage, in px. */
export type GlowBox = { x: number; y: number; width: number; height: number }

/** When each part of one block starts and how long it takes, in ms. */
export type GlowSchedule = {
  contentAt: number
  contentFor: number
  lightAt: number
  beamAt: number
  beamFor: number
  /** When the outline starts to go out, counted from `lightAt`. */
  fadeAt: number
}
