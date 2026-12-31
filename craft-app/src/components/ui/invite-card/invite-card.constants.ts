import { PALETTE } from '@/lib/colors'

import type { InviteCardMedia, InviteCardPicture } from './invite-card.types'

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=160&h=160&q=80`

export const DEFAULT_AVATAR: InviteCardPicture = {
  src: `${photo('1494790108377-be9c29b29330')}&crop=faces`,
  alt: '',
}

export const DEFAULT_PICTURE: InviteCardPicture = {
  src: photo('1506126613408-eca07ce68773'),
  alt: '',
}

/** The muted line, by what the card is about. */
export const MESSAGES: Record<InviteCardMedia['kind'], string> = {
  event: 'is going to join you for:',
  file: 'shared a file with you:',
  photos: 'added photos to:',
  voice: 'left you a voice message:',
  note: 'wrote you a note:',
}

/** The tag of each file type and its colour. All are dark enough for white print. */
export const FILE_KINDS = {
  pdf: { tag: 'PDF', color: PALETTE.cherry },
  doc: { tag: 'DOC', color: PALETTE.royal },
  sheet: { tag: 'XLS', color: PALETTE.pine },
  slides: { tag: 'PPT', color: '#b8451a' },
  zip: { tag: 'ZIP', color: PALETTE.slate },
} as const

export const NOTE_PAPERS = {
  lemon: '#fdeb8b',
  rose: '#fbd0dc',
  mint: '#c4eedd',
  sky: '#cfe4fd',
} as const

export const VOICE_COLOR = PALETTE.indigo
export const STAGGER = 0.06

export const LINE_IN = { duration: 0.4, ease: [0.23, 1, 0.32, 1] } as const
export const LINE_FROM = { opacity: 0, transform: 'translateY(10px)', filter: 'blur(4px)' }
export const LINE_TO = { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' }

/** The pictures land after their line, with a small bounce. */
export const POP = { type: 'spring', visualDuration: 0.35, bounce: 0.35 } as const
export const POP_LAG = 0.12
export const PICTURE_TILT = 6
