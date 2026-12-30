import type { ComponentProps } from 'react'

export type ThreadMessage = {
  id: string
  /** `unsent` is the note that stays where a message was taken back. */
  kind: 'received' | 'sent' | 'unsent'
  text: string
}

export type PullToUnsendProps = Omit<ComponentProps<'section'>, 'children' | 'onChange'> & {
  /** What the chat is, for screen readers. */
  label?: string
  /** The messages at the start. The component holds the thread from then on. */
  defaultMessages?: readonly ThreadMessage[]
  onSend?: (message: ThreadMessage) => void
  /** Called with the message that was taken back. */
  onUnsend?: (message: ThreadMessage) => void
  /** How far towards the field a message has to go, from 0 to 1. */
  threshold?: number
  placeholder?: string
  /** All the words, for another language. */
  copy?: Partial<PullToUnsendCopy>
}

export type PullToUnsendCopy = {
  pull: string
  release: string
  unsent: string
  delivered: string
  unsend: string
  send: string
}

/** `pull` follows the finger, `back` returns to the thread, the other two change places. */
export type FlightPhase = 'pull' | 'back' | 'unsend' | 'send'

type Point = { x: number; y: number }

/** A message on its way between the thread and the field, measured in px from the component. */
export type Flight = {
  phase: FlightPhase
  message: ThreadMessage
  width: number
  height: number
  /** Middle of the message in the thread. */
  rest: Point
  /** Middle of the text once it stands in the field. */
  inField: Point
  field: { left: number; top: number; width: number; height: number }
}
