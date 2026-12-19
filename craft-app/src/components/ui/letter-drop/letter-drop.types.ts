import type { ComponentProps, Ref } from 'react'

import type { FilmHandle } from '@/hooks/use-film'

export type LetterDropContent = {
  /** Stands on the wall and is hit. */
  word: string
  /** Thrown one after the other at the start. Five read best. */
  letters: string
  /** Thrown all at once after that. */
  burst: string
  /** Comes up at the end, one entry for each line. */
  sentence: readonly string[]
  /** The part of the sentence that falls into its place. */
  accent: string
  tagline: string
}

export type LetterDropProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> &
  Partial<LetterDropContent> & {
    /** @default true */
    playing?: boolean
    /** 1 is the speed of the film. @default 1 */
    speed?: number
    ref?: Ref<FilmHandle>
  }
