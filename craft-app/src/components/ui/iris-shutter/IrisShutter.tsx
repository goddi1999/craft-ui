import { useFilm } from '@/hooks/use-film'
import { cn } from '@/lib/utils'

import { FILM, STILL } from './iris-shutter.motion'
import { createStage, DEFAULT_CONTENT } from './iris-shutter.stage'
import type { IrisShutterProps } from './iris-shutter.types'

/**
 * Lenses behind lenses: each shutter snaps open, cuts its own word into pieces and flies past, and the
 * next word waits behind it. The last one opens on a sentence.
 */
export function IrisShutter({
  words = DEFAULT_CONTENT.words,
  sentence = DEFAULT_CONTENT.sentence,
  tagline = DEFAULT_CONTENT.tagline,
  playing = true,
  speed = 1,
  ref,
  className,
  ...props
}: IrisShutterProps) {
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
      data-slot="iris-shutter"
      className={cn('relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-[#15131a]', className)}
    >
      <canvas ref={canvas} role="img" aria-label={sentence.join(' ')} className="absolute inset-0 size-full" />
    </div>
  )
}
