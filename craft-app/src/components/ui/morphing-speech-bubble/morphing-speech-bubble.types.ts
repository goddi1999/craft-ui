import type { ReactNode } from 'react'

import type { SpeechBubbleSide, SpeechBubbleTone } from '@/components/ui/speech-bubble'

export type MorphingSpeechBubbleProps = {
  /** The current message. Changing it morphs the bubble to fit the new text; '' leaves only the name. */
  message: string
  avatarSrc?: string
  /** Drawn in place of the `avatarSrc` picture, e.g. an animated head. */
  avatar?: ReactNode
  /** Who is speaking; used as the avatar's alt text. */
  name: string
  /** Write the name above the message. @default false */
  showName?: boolean
  /** `sm` is a small bubble for busy places such as a canvas. @default 'md' */
  size?: 'sm' | 'md'
  tone?: SpeechBubbleTone
  /** Which side the avatar sits on; the tail points at it. */
  side?: SpeechBubbleSide
  /** Seconds the bubble takes to settle into its new size. */
  duration?: number
  /** Spring overshoot, 0 (none) to 0.5 (playful). */
  bounce?: number
  /** Blur the outgoing and incoming text so the swap reads as one shape. */
  blur?: boolean
  /** Longest line in px before the text wraps. */
  maxWidth?: number
  avatarSize?: number
  /** Show the up / down stepper and call this to go back a message. */
  onPrevious?: () => void
  /** Show the up / down stepper and call this to go forward a message. */
  onNext?: () => void
  canGoPrevious?: boolean
  canGoNext?: boolean
  className?: string
}

export type Size = { width: number; height: number }
