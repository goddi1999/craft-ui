import { MorphingSpeechBubble } from '@/components/ui/morphing-speech-bubble'
import {
  SpeechBubbleBody,
  SpeechBubbleRoot,
  SpeechBubbleTail,
  SpeechBubbleText,
} from '@/components/ui/speech-bubble'
import { cn } from '@/lib/utils'

import { LIP_SYNC_BUBBLE_SIZES } from './buddy-lip-sync.constants'
import type { LipSyncBubbleProps } from './buddy-lip-sync.types'

/** Turns the tail of the bubble to its upper edge. */
const TAIL_ON_TOP =
  '[&_[data-slot=speech-bubble-tail]]:top-[-8px] [&_[data-slot=speech-bubble-tail]]:bottom-auto [&_[data-slot=speech-bubble-tail]]:-scale-y-100'

/**
 * What the buddy is saying, in a speech bubble: the line of the word at the playhead. `words`
 * marks that word in a bubble that stands still; `morph` springs to the size of each new line.
 */
export function LipSyncBubble({
  words,
  current,
  kind = 'words',
  side = 'right',
  tail: edge = 'bottom',
  tone = 'blue',
  size = 'md',
  content = 'line',
  className,
}: LipSyncBubbleProps) {
  // before the first word the first line is already there to read
  const line = words[Math.max(current, 0)]?.line ?? 0
  const spoken = words
    .map((word, index) => ({ ...word, index }))
    .filter((word) =>
      content === 'word' ? word.index === Math.max(current, 0) : word.line === line,
    )
  if (spoken.length === 0) return null
  // the tail is on the side of the head: a bubble on the right has it on its left
  const tail = side === 'right' ? 'left' : 'right'
  const { maxWidth, text: textSize } = LIP_SYNC_BUBBLE_SIZES[size]
  const turned = edge === 'top' && TAIL_ON_TOP

  if (kind === 'morph')
    return (
      <MorphingSpeechBubble
        message={spoken.map(({ text }) => text).join(' ')}
        name="Buddy"
        // the big head next to it is the speaker
        avatar={<span hidden />}
        size={size === 'lg' ? 'md' : 'sm'}
        side={tail}
        tone={tone}
        maxWidth={maxWidth}
        className={cn('gap-0', turned, className)}
      />
    )

  return (
    <SpeechBubbleRoot tone={tone} className={cn('mr-0', turned, className)}>
      <SpeechBubbleBody
        className="rounded-[18px] px-3.5 py-2 lg:px-3.5 lg:py-2"
        style={{ maxWidth }}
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
        <SpeechBubbleText
          className={cn('leading-[1.35] font-medium tracking-normal text-pretty', textSize)}
        >
          {spoken.map(({ text, index }) => (
            <span key={index}>
              <span
                data-current={index === current || undefined}
                className={cn(
                  'rounded-[3px] transition-opacity duration-100',
                  index > current && 'opacity-55',
                  // the ring widens the mark without moving the words
                  content === 'line' &&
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
