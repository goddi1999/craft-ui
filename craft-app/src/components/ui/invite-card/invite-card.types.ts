import type { ComponentProps } from 'react'

export type InviteCardPicture = {
  src: string
  alt: string
}

export type InviteCardProps = Omit<ComponentProps<'article'>, 'children'> & {
  /** Who is coming. */
  guest: string
  avatar: InviteCardPicture
  /** The muted line between the guest and the event. */
  message?: string
  event: string
  picture: InviteCardPicture
  /** Muted lines under the rule: the day, the time, the place. */
  details: readonly string[]
  /** Seconds between one line and the next as the card comes in. */
  stagger?: number
}
