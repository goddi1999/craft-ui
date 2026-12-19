import type { ComponentProps, Ref } from 'react'

import type { FilmHandle } from '@/hooks/use-film'

export type ScannerContent = {
  /** Read in the first two passes. */
  word: string
  /** Repeated over the whole screen in the third pass. */
  tile: string
  /** Left behind by the last pass, one entry for each line. */
  sentence: readonly string[]
  /** A word of the sentence that flickers. Empty for none. */
  accent: string
  tagline: string
}

export type NoiseScannerProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> &
  Partial<ScannerContent> & {
    /** @default true */
    playing?: boolean
    /** 1 is the speed of the film. @default 1 */
    speed?: number
    ref?: Ref<FilmHandle>
  }
