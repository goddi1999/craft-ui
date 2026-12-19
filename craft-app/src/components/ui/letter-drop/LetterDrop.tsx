import { useFilm } from '@/hooks/use-film'
import { cn } from '@/lib/utils'

import { FILM, STILL } from './letter-drop.motion'
import { createStage, DEFAULT_CONTENT } from './letter-drop.stage'
import type { LetterDropProps } from './letter-drop.types'

/**
 * Black letters are thrown at a word, bounce off and fall, first one by one and then an armful. The last
 * ones tumble into a sentence.
 */
export function LetterDrop({
  word = DEFAULT_CONTENT.word,
  letters = DEFAULT_CONTENT.letters,
  burst = DEFAULT_CONTENT.burst,
  sentence = DEFAULT_CONTENT.sentence,
  accent = DEFAULT_CONTENT.accent,
  tagline = DEFAULT_CONTENT.tagline,
  playing = true,
  speed = 1,
  ref,
  className,
  ...props
}: LetterDropProps) {
  const content = { word, letters, burst, sentence, accent, tagline }
  const { box, canvas } = useFilm({
    ref,
    create: (target) => createStage(target, content),
    content: JSON.stringify(content),
    to: FILM,
    still: STILL,
    playing,
    speed,
  })

  return (
    <div
      {...props}
      ref={box}
      data-slot="letter-drop"
      className={cn('relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-[#e2e5e8]', className)}
    >
      <canvas ref={canvas} role="img" aria-label={sentence.join(' ')} className="absolute inset-0 size-full" />
    </div>
  )
}
