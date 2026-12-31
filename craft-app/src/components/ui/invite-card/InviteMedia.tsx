import { FILE_KINDS, NOTE_PAPERS, PICTURE_TILT } from './invite-card.constants'
import { InvitePicture, InviteToken } from './invite-card-parts'
import type { InviteCardMedia, InviteFileKind } from './invite-card.types'
import { Waveform } from './Waveform'

/** A sheet of paper with a folded corner and the tag of its type. */
function FileSheet({ type }: { type: InviteFileKind }) {
  const { tag, color } = FILE_KINDS[type]
  return (
    <svg viewBox="0 0 26 32" className="block h-[1.6em] drop-shadow-md">
      <path
        fill="#fff"
        stroke="#00000018"
        d="M3.5.5H17L25.5 9V28.5A3 3 0 0 1 22.5 31.5H3.5A3 3 0 0 1 .5 28.5V3.5A3 3 0 0 1 3.5.5Z"
      />
      <path fill="#dcdce1" d="M17 .5V6.5A2.5 2.5 0 0 0 19.5 9H25.5Z" />
      <path stroke="#cfcfd6" strokeWidth="1.6" strokeLinecap="round" d="M5 8h7M5 12h11" />
      <rect y="16" width="26" height="10.5" fill={color} />
      <text
        x="13"
        y="24"
        textAnchor="middle"
        fill="#fff"
        fontSize="7.6"
        fontWeight="700"
        letterSpacing="0.3"
      >
        {tag}
      </text>
    </svg>
  )
}

/** The part of the sentence that shows what it is about, set into the line like a word. */
export function InviteMedia({ media, delay }: { media: InviteCardMedia; delay: number }) {
  switch (media.kind) {
    case 'event':
      return (
        <InvitePicture
          picture={media.picture}
          delay={delay}
          tilt={PICTURE_TILT}
          className="rounded-[0.4em]"
        />
      )
    case 'file':
      return (
        <InviteToken delay={delay} tilt={PICTURE_TILT}>
          <FileSheet type={media.type} />
        </InviteToken>
      )
    case 'photos':
      return (
        <span className="flex shrink-0 -space-x-[0.55em]">
          {media.photos.slice(0, 3).map((photo, index) => (
            <InvitePicture
              key={photo.src}
              picture={photo}
              delay={delay + index * 0.05}
              tilt={(index - 1) * PICTURE_TILT}
              className="rounded-[0.4em]"
            />
          ))}
        </span>
      )
    case 'voice':
      return (
        <InviteToken delay={delay} className="flex h-[1.4em] items-center">
          <Waveform levels={media.levels} className="h-[1em] text-foreground" />
        </InviteToken>
      )
    case 'note':
      return (
        <InviteToken delay={delay} tilt={PICTURE_TILT}>
          <span
            className="block size-[1.1em] rounded-[0.15em] rounded-br-[0.45em] shadow-md shadow-foreground/15"
            style={{ backgroundColor: NOTE_PAPERS[media.paper ?? 'lemon'] }}
          />
        </InviteToken>
      )
  }
}
