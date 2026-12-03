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
  /**
   * How many questions the stack shows before it scrolls; older ones scroll in under a fade.
   * Without it the stack fills the space above the composer, then scrolls.
   */
  visibleQuestions?: number
  /** Called with the id of the question picked from the index. */
  onJump?: (id: string) => void
  /** Set a height; the transcript scrolls inside it. */
  className?: string
}

/**
 * The stack's scroll region, in px from the top of the chat: where it starts, how tall it is,
 * and how tall its content is (at least the region, so a short stack sits at the bottom).
 */
export type StackFrame = { top: number; height: number; content: number }

/** One question in the stack. `from`, `to` and `back` are in the stack content's coordinates. */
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
