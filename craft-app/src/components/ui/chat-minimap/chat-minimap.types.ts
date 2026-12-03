import type { ReactNode } from 'react'

export type ChatMinimapMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; content: ReactNode }

/**
 * A long chat transcript with a question index. Open the index and every question you asked
 * flies out of the transcript into a compact stack above the composer while the rest blurs.
 * Hover a question to mark it; pick one and the stack flies back as the transcript scrolls to
 * it, the blur clears and the question stays highlighted for a beat. Built from a
 * conversation-index screen recording.
 */
export type ChatMinimapProps = {
  messages: ChatMinimapMessage[]
  /** Composer placeholder. @default 'Send a message' */
  placeholder?: string
  /** Called with the id of the question picked from the index. */
  onJump?: (id: string) => void
  /** Set a height; the transcript scrolls inside it. */
  className?: string
}

export type IndexItem = {
  id: string
  text: string
  width: number
  height: number
  from: { x: number; y: number }
  to: { x: number; y: number }
  back: { x: number; y: number } | null
}

export type IndexPhase = 'open' | 'closing' | 'settling'
