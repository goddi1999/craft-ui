import { cn } from '@/lib/utils'

import { FILE_KINDS, NOTE_PAPERS, VOICE_COLOR } from './invite-card.constants'
import type { InviteCardContent } from './invite-card.types'
import { Waveform } from './Waveform'

const COVER = 'size-full min-h-0 min-w-0 bg-neutral-200 object-cover'
const TITLE = 'line-clamp-2 text-[11px] leading-[1.25] font-semibold tracking-tight wrap-break-word'
/** Lines of print, by their width. */
const PRINT = ['100%', '88%', '96%', '60%']

/**
 * The card as a small sheet. What it is about stands at the top, because in a folder only the top
 * looks out.
 */
export function InviteMini({ guest, avatar, subject, media }: InviteCardContent) {
  switch (media.kind) {
    case 'event':
      return (
        <div className="flex size-full flex-col bg-white text-neutral-900">
          <div className="relative h-1/2">
            <img src={media.picture.src} alt={media.picture.alt} className={COVER} />
            <img
              src={avatar.src}
              alt={avatar.alt}
              className="absolute -bottom-2.5 left-2 size-6 rounded-full border-2 border-white object-cover"
            />
          </div>
          <p className={cn(TITLE, 'px-2 pt-3.5')}>{subject}</p>
        </div>
      )
    case 'file': {
      const { tag, color } = FILE_KINDS[media.type]
      return (
        <div className="flex size-full flex-col gap-1.5 bg-white p-2 text-neutral-900">
          <span
            className="self-start rounded-[5px] px-1.5 py-0.5 text-[10px] leading-3.5 font-bold tracking-wide text-white"
            style={{ backgroundColor: color }}
          >
            {tag}
          </span>
          <p className={TITLE}>{subject}</p>
          <span aria-hidden className="mt-0.5 flex flex-col gap-1.5">
            {PRINT.map((width) => (
              <span key={width} className="h-1 rounded-full bg-neutral-200" style={{ width }} />
            ))}
          </span>
        </div>
      )
    }
    case 'photos': {
      const [first, ...others] = media.photos.slice(0, 3)
      return (
        <div className="grid size-full auto-cols-fr grid-flow-col gap-0.5 bg-white p-1">
          <img src={first.src} alt={first.alt} className={cn(COVER, 'rounded-md')} />
          {others.length > 0 && (
            <div className="grid min-h-0 auto-rows-fr gap-0.5">
              {others.map((photo) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={photo.alt}
                  className={cn(COVER, 'rounded-md')}
                />
              ))}
            </div>
          )}
        </div>
      )
    }
    case 'voice':
      return (
        <div
          className="flex size-full flex-col gap-2 p-2.5 text-white"
          style={{ backgroundColor: VOICE_COLOR }}
        >
          <Waveform levels={media.levels} className="h-7 justify-between gap-px" />
          <p className={TITLE}>{subject}</p>
        </div>
      )
    case 'note':
      return (
        <div
          className="flex size-full flex-col gap-1.5 p-2.5 text-neutral-900"
          style={{ backgroundColor: NOTE_PAPERS[media.paper ?? 'lemon'] }}
        >
          <p className={cn(TITLE, 'line-clamp-4')}>{subject}</p>
          <p className="truncate text-[10px] text-neutral-700">{guest}</p>
        </div>
      )
  }
}
