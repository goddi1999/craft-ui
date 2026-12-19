import { useFilm } from '@/hooks/use-film'
import { cn } from '@/lib/utils'

import { FILM, STILL } from './noise-scanner.motion'
import { createStage, DEFAULT_CONTENT } from './noise-scanner.stage'
import type { NoiseScannerProps } from './noise-scanner.types'

/**
 * A beam of white grain reads a black screen from left to right. Letters only show at its edges, until
 * the last pass leaves a whole sentence behind.
 */
export function NoiseScanner({
  word = DEFAULT_CONTENT.word,
  tile = DEFAULT_CONTENT.tile,
  sentence = DEFAULT_CONTENT.sentence,
  accent = DEFAULT_CONTENT.accent,
  tagline = DEFAULT_CONTENT.tagline,
  playing = true,
  speed = 1,
  ref,
  className,
  ...props
}: NoiseScannerProps) {
  const content = { word, tile, sentence, accent, tagline }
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
      data-slot="noise-scanner"
      className={cn('relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-black', className)}
    >
      <canvas ref={canvas} role="img" aria-label={sentence.join(' ')} className="absolute inset-0 size-full" />
    </div>
  )
}
