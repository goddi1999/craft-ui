import { MESSAGES, STAGGER } from './invite-card.constants'
import { InviteLine, InvitePicture } from './invite-card-parts'
import { InviteMedia } from './InviteMedia'
import type { InviteCardContent } from './invite-card.types'

type InviteSentenceProps = InviteCardContent & { stagger?: number }

/** The full card: one sentence, a rule and the details. The lines rise in one after another. */
export function InviteSentence({
  guest,
  avatar,
  subject,
  media,
  message = MESSAGES[media.kind],
  details,
  stagger = STAGGER,
}: InviteSentenceProps) {
  return (
    <>
      <p className="space-y-1 text-[min(1.65rem,7.5cqw)] leading-tight font-semibold tracking-tight text-balance">
        <InviteLine delay={0}>
          <InvitePicture picture={avatar} delay={0} className="rounded-full" />
          {guest}
        </InviteLine>
        <InviteLine delay={stagger} className="text-muted-foreground">
          {message}
        </InviteLine>
        <InviteLine delay={stagger * 2}>
          <span className="min-w-0 wrap-break-word">{subject}</span>
          <InviteMedia media={media} delay={stagger * 2} />
        </InviteLine>
      </p>

      <span
        aria-hidden
        className="my-[6.5cqw] h-px w-3/4 bg-linear-to-r from-transparent via-border to-transparent"
      />

      <ul className="space-y-1 text-[min(1.25rem,5.7cqw)] tracking-tight text-muted-foreground">
        {details.map((detail, index) => (
          <li key={detail}>
            <InviteLine delay={stagger * (index + 4)}>{detail}</InviteLine>
          </li>
        ))}
      </ul>
    </>
  )
}
