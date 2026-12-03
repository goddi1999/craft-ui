import type { ReactNode } from 'react'

/**
 * A media card with a blue message bubble under it that types its text out letter by letter,
 * growing a line at a time with a soft glow. Built from a short-form video edit.
 */
export type TypingBubbleProps = {
  /** The text the bubble types out. Screen readers get it whole, at once. */
  text: string
  /** Anything to show above the bubble, usually an image or a video. */
  media?: ReactNode
  /** Milliseconds per character. @default 40 */
  charMs?: number
  /** Milliseconds before typing starts. @default 300 */
  startDelay?: number
  /** Called once every character is on screen. */
  onDone?: () => void
  className?: string
}
