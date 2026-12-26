import { MorphingSpeechBubble } from '@/components/ui/morphing-speech-bubble'
import {
  SpeechBubbleBody,
  SpeechBubbleRoot,
  SpeechBubbleTail,
  SpeechBubbleText,
} from '@/components/ui/speech-bubble'
import { cn } from '@/lib/utils'

import type { LipSyncBubbleProps } from './buddy-lip-sync.types'

/** Longest line in px before the words wrap. */
const MAX_WIDTH = 230

/**
 * What the buddy is saying, in a speech bubble: the line of the word at the playhead. `words`
 * marks that word in a bubble that stands still; `morph` springs to the size of each new line.
 */
export function LipSyncBubble({
  words,
  current,
  kind = 'words',
  side = 'right',
  tone = 'default',
  className,
}: LipSyncBubbleProps) {
  // before the first word the first line is already there to read
  const line = words[Math.max(current, 0)]?.line ?? 0
  const spoken = words
    .map((word, index) => ({ ...word, index }))
    .filter((word) => word.line === line)
  if (spoken.length === 0) return null
  // the tail is on the side of the head: a bubble on the right has it on its left
  const tail = side === 'right' ? 'left' : 'right'

  if (kind === 'morph')
    return (
      <MorphingSpeechBubble
        message={spoken.map(({ text }) => text).join(' ')}
        name="Buddy"
        // the big head next to it is the speaker
        avatar={<span hidden />}
        size="sm"
        side={tail}
        tone={tone}
        maxWidth={MAX_WIDTH}
        className={cn('gap-0', className)}
      />
    )

  return (
    <SpeechBubbleRoot tone={tone} className={cn('mr-0', className)}>
      <SpeechBubbleBody
        className="rounded-[18px] px-3.5 py-2 lg:px-3.5 lg:py-2"
        style={{ maxWidth: MAX_WIDTH }}
      >
        <SpeechBubbleTail
          side={tail}
          className={cn(
            'h-5 md:h-5',
            tail === 'left'
              ? 'left-[-10px] md:left-[-10px] lg:left-[-10px]'
              : 'right-[-10px] md:right-[-10px] lg:right-[-10px]',
          )}
        />
        <SpeechBubbleText className="text-[13px] leading-[1.35] font-medium tracking-normal text-pretty md:text-[13px] lg:text-[13px]">
          {spoken.map(({ text, index }) => (
            <span key={index}>
              <span
                data-current={index === current || undefined}
                className={cn(
                  'rounded-[3px] transition-opacity duration-100',
                  index > current && 'opacity-55',
                  // the ring widens the mark without moving the words
                  index === current &&
                    'bg-(--speech-bubble-fg) text-(--speech-bubble-bg) shadow-[0_0_0_2px_var(--speech-bubble-fg)]',
                )}
              >
                {text}
              </span>{' '}
            </span>
          ))}
        </SpeechBubbleText>
      </SpeechBubbleBody>
    </SpeechBubbleRoot>
  )
}
