import { useFilm } from '@/hooks/use-film'
import { cn } from '@/lib/utils'

import { FILM, STILL } from './hop-ball.motion'
import { createStage, DEFAULT_CONTENT } from './hop-ball.stage'
import type { HopBallProps } from './hop-ball.types'

/**
 * A black ball hops along two words that lie on the floor, past the viewer between the letters, and ends
 * as the full stop of a sentence that rises out of the wall.
 */
export function HopBall({
  words = DEFAULT_CONTENT.words,
  sentence = DEFAULT_CONTENT.sentence,
  tagline = DEFAULT_CONTENT.tagline,
  playing = true,
  speed = 1,
  ref,
  className,
  ...props
}: HopBallProps) {
  const content = { words, sentence, tagline }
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
      data-slot="hop-ball"
      className={cn('relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-[#dfe1e6]', className)}
    >
      <canvas ref={canvas} role="img" aria-label={sentence.join(' ')} className="absolute inset-0 size-full" />
    </div>
  )
}
