import { cn } from '@/lib/utils'

import { InviteMini } from './InviteMini'
import { InviteSentence } from './InviteSentence'
import type { InviteCardProps } from './invite-card.types'

const SQUIRCLE = 'supports-[corner-shape:squircle]:[corner-shape:squircle]'

/**
 * A notification that reads as one sentence: who it comes from, what it is about, and the thing
 * itself set into the text like a word. That can be an event, a file, photos, a voice message or a
 * note. `size="mini"` is the same content as a small sheet, for a folder or a stack.
 */
export function InviteCard({
  guest,
  avatar,
  message,
  subject,
  media,
  details,
  size = 'full',
  stagger,
  className,
  ...props
}: InviteCardProps) {
  const content = { guest, avatar, message, subject, media, details }

  if (size === 'mini') {
    return (
      <article
        {...props}
        data-slot="invite-card"
        data-size="mini"
        data-kind={media.kind}
        className={cn('aspect-[110/116] w-27.5 overflow-hidden rounded-xl text-left', className)}
      >
        <InviteMini {...content} />
      </article>
    )
  }

  return (
    <article
      {...props}
      data-slot="invite-card"
      data-size="full"
      data-kind={media.kind}
      className={cn(
        '@container flex aspect-square w-96 max-w-full rounded-[3.5rem] bg-foreground/8 p-4 text-center dark:bg-foreground/6',
        'supports-[corner-shape:squircle]:rounded-[5.5rem]',
        SQUIRCLE,
        className,
      )}
    >
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col items-center justify-center rounded-[2.6rem] bg-card px-4 shadow-xl shadow-foreground/10',
          'supports-[corner-shape:squircle]:rounded-[4.5rem]',
          SQUIRCLE,
        )}
      >
        <InviteSentence {...content} stagger={stagger} />
      </div>
    </article>
  )
}
