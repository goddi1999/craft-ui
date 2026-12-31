import type { Chapter } from '@/components/ui/chapter-player'
import { FPS } from '@/components/ui/hello-film'

import { LENGTH, type Plan } from './logo-blueprint.constants'

/** The steps of a film, named for whoever watches it. */
export function chaptersOf({ mark, word, pullAt }: Plan): Chapter[] {
  const last = word ?? mark
  const steps: [label: string, frame: number | undefined][] = [
    ['Lines', 0],
    ['Outline', mark.drawAt],
    ['Sand', mark.pour?.from],
    ['Light', mark.lightAt],
    ['Name', pullAt],
    ['Logo', last.lightAt + LENGTH.light],
  ]
  return steps.flatMap(([label, frame]) =>
    frame === undefined ? [] : [{ label, start: frame / FPS }],
  )
}
