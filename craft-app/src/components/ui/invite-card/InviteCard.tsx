import { cn } from '@/lib/utils'

import { MESSAGE, PICTURE_TILT, STAGGER } from './invite-card.constants'
import { InviteLine, InvitePicture } from './invite-card-parts'
import type { InviteCardProps } from './invite-card.types'

/**
 * A notification that reads as one sentence: who is coming, to what, and when, with the two
 * pictures set into the text like words. The lines rise in one after another.
 */
export function InviteCard({
  guest,
  avatar,
  message = MESSAGE,
  event,
  picture,
  details,
  stagger = STAGGER,
  className,
  ...props
}: InviteCardProps) {
  return (
    <article
      {...props}
      data-slot="invite-card"
      className={cn(
        '@container flex aspect-square w-96 max-w-full rounded-[3.5rem] bg-foreground/8 p-4 text-center dark:bg-foreground/6',
        'supports-[corner-shape:squircle]:rounded-[5.5rem] supports-[corner-shape:squircle]:[corner-shape:squircle]',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center rounded-[2.6rem] bg-card px-4 shadow-xl shadow-foreground/10',
          'supports-[corner-shape:squircle]:rounded-[4.5rem] supports-[corner-shape:squircle]:[corner-shape:squircle]',
        )}
      >
        <p className="space-y-1 text-[min(1.65rem,7.5cqw)] leading-tight font-semibold tracking-tight text-balance">
          <InviteLine delay={0}>
            <InvitePicture picture={avatar} delay={0} className="rounded-full" />
            {guest}
          </InviteLine>
          <InviteLine delay={stagger} className="text-muted-foreground/60">
            {message}
          </InviteLine>
          <InviteLine delay={stagger * 2}>
            {event}
            <InvitePicture
              picture={picture}
              delay={stagger * 2}
              tilt={PICTURE_TILT}
              className="rounded-[0.4em]"
            />
          </InviteLine>
        </p>

        <span
          aria-hidden
          className="my-[6.5cqw] h-px w-3/4 bg-linear-to-r from-transparent via-border to-transparent"
        />

        <ul className="space-y-1 text-[min(1.25rem,5.7cqw)] tracking-tight text-muted-foreground/70">
          {details.map((detail, index) => (
            <li key={detail}>
              <InviteLine delay={stagger * (index + 4)}>{detail}</InviteLine>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
