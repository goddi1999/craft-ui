import type { ComponentProps } from 'react'

import type { FILE_KINDS, NOTE_PAPERS } from './invite-card.constants'

export type InviteCardPicture = {
  src: string
  alt: string
}

export type InviteFileKind = keyof typeof FILE_KINDS
export type InviteNotePaper = keyof typeof NOTE_PAPERS

/** What the card is about. It decides how the card looks and what its muted line says. */
export type InviteCardMedia =
  | { kind: 'event'; picture: InviteCardPicture }
  | { kind: 'file'; type: InviteFileKind }
  /** The first three are shown. */
  | { kind: 'photos'; photos: readonly InviteCardPicture[] }
  /** How loud the message is over its length, each from 0 to 1. */
  | { kind: 'voice'; levels: readonly number[] }
  | { kind: 'note'; paper?: InviteNotePaper }

export type InviteCardContent = {
  /** Who it comes from. */
  guest: string
  avatar: InviteCardPicture
  /** The muted line in the middle. Every kind of media has its own. */
  message?: string
  /** The event, the name of the file or the album, or the words of the note. */
  subject: string
  media: InviteCardMedia
  /** Muted lines under the rule: the day, the size, the place. */
  details: readonly string[]
}

export type InviteCardProps = Omit<ComponentProps<'article'>, 'children'> &
  InviteCardContent & {
    /** `full` is the sentence, `mini` a small sheet for folders and stacks. @default 'full' */
    size?: 'full' | 'mini'
    /** Seconds between one line and the next as the full card comes in. */
    stagger?: number
  }
