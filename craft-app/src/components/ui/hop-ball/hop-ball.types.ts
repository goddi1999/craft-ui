import type { ComponentProps, Ref } from 'react'

import type { FilmHandle } from '@/hooks/use-film'

export type HopBallContent = {
  /** The two words the ball hops along. */
  words: readonly [string, string]
  /** Rises out of the wall at the end, one entry for each line. The ball becomes its full stop. */
  sentence: readonly string[]
  tagline: string
}

export type HopBallProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> &
  Partial<HopBallContent> & {
    /** @default true */
    playing?: boolean
    /** 1 is the speed of the film. @default 1 */
    speed?: number
    ref?: Ref<FilmHandle>
  }
