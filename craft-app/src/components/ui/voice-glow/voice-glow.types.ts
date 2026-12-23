import type { ComponentProps } from 'react'

import type { BuddyColor } from '@/components/ui/mushroom-buddy'

import type { GLOW_LOOKS, GLOW_STATES } from './voice-glow.constants'

export type VoiceGlowColor = BuddyColor
export type VoiceGlowLook = (typeof GLOW_LOOKS)[number]
export type VoiceGlowState = (typeof GLOW_STATES)[number]

/** A loudness from 0 to 1, or a function that is asked for it every frame. */
export type VoiceLevel = number | (() => number)

export type Rgb = readonly [number, number, number]

export type VoiceGlowProps = ComponentProps<'div'> & {
  /**
   * `listening` rises with the voice, `thinking` sweeps from side to side, `idle` is dark.
   * Left out, it listens while there is a `stream` or a `level`.
   */
  state?: VoiceGlowState
  /** A microphone stream, as `useMicrophone().stream` gives it. Its loudness drives the glow. */
  stream?: MediaStream | null
  /** The loudness, if it does not come from a stream. */
  level?: VoiceLevel
  /** `pixel` is drawn in small squares, `soft` is a smooth light. @default 'pixel' */
  look?: VoiceGlowLook
  /** Our colour names, from left to right. @default GLOW_COLORS */
  colors?: readonly VoiceGlowColor[]
  /** How high the glow can get, in px. @default 56 */
  glowHeight?: number
}
