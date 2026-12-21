import type { ComponentProps } from 'react'

/** Where the exchange is: writing, dictating, tidying the dictation, then the agent's turn. */
export type AgentChatPhase = 'idle' | 'listening' | 'cleaning' | 'thinking' | 'replying' | 'done'

/** One stretch of dictation: what the transcriber heard, and the tidied text that replaces it. */
export type TranscriptSegment = { heard: string; clean: string }

/** A step of the agent's thinking, with the reason it gives when you tap it. */
export type ThinkingStep = { title: string; why: string }

/** Everything the demo plays: nothing is transcribed or generated for real. */
export type AgentChatScript = {
  transcript: readonly TranscriptSegment[]
  steps: readonly ThinkingStep[]
  reply: string
}

export type AgentChatProps = Omit<ComponentProps<'div'>, 'children' | 'onSubmit'> & {
  /** The dictation, thinking and reply to play. @default AGENT_CHAT_SCRIPT */
  script?: AgentChatScript
  /** Also the field's accessible name. @default 'Frag Claude' */
  placeholder?: string
  /** Called with the message when it is sent; the reply is the script's either way. */
  onSend?: (message: string) => void
}
