import type { ComponentProps } from 'react'

import type { GRAINS, SANDS } from './voice-sand.constants'

/** What the pile is made of: characters, round dots or square tiles. */
export type VoiceSandGrain = (typeof GRAINS)[number]
export type VoiceSandColor = keyof typeof SANDS

/** A loudness from 0 to 1, or a function that is asked for it every frame. */
export type VoiceLevel = number | (() => number)

export type VoiceSandProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** What was understood so far. New words are blown in from the pile. */
  transcript: string
  /** The microphone is on. When it goes off, the pile falls flat. */
  listening: boolean
  /** Drives the height of the pile. @default 0.4 */
  level?: VoiceLevel
  /** @default 'glyph' */
  grain?: VoiceSandGrain
  /** @default 'white' */
  color?: VoiceSandColor
  /** Shown while nothing was said yet. @default 'Listening…' */
  placeholder?: string
  /** The round button: it stops, and starts again once it has stopped. */
  onToggle?: () => void
}

/** Where the last letter is, so grains can fly to it. */
export type TextHead = { x: number; y: number }
