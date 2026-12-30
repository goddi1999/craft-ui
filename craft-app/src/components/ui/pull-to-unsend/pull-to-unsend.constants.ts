import type { PullToUnsendCopy, ThreadMessage } from './pull-to-unsend.types'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Back into the thread after letting go too early. */
export const BACK = { type: 'spring', duration: 0.3, bounce: 0.12 } as const
/** Into the field: down at once, then along it to the start of the line. */
export const INTO_FIELD = {
  x: { type: 'spring', duration: 0.5, bounce: 0 },
  y: { type: 'spring', duration: 0.24, bounce: 0 },
} as const
/** Out of the field: up first, then across. */
export const OUT_OF_FIELD = {
  x: { type: 'spring', duration: 0.68, bounce: 0 },
  y: { type: 'spring', duration: 0.42, bounce: 0 },
} as const
/** The corner that hangs back and draws the strand. */
export const TRAIL = { stiffness: 420, damping: 34 } as const

/** A pointer that moved less than this many px was a press. */
export const DRAG_SLOP = 4
/** Once armed, a message has to go back this much of the way to be safe again. */
export const DISARM_GAP = 0.12
/** Height of a selected word in the field, in px. */
export const SELECTION_HEIGHT = 24
/** Inner space of a message on the left and right, in px. Matches `px-3.5`. */
export const BUBBLE_PAD = 14

export const DEFAULT_COPY: PullToUnsendCopy = {
  pull: 'Pull to unsend',
  release: 'Release to unsend',
  unsent: 'You unsent a message',
  delivered: 'Delivered',
  unsend: 'Unsend',
  send: 'Send',
}

export const DEFAULT_MESSAGES: ThreadMessage[] = [
  { id: 'first', kind: 'received', text: 'The ferry leaves at nine' },
  { id: 'second', kind: 'sent', text: 'I overslept' },
]
