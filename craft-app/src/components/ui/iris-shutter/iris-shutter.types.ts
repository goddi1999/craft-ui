import type { ComponentProps, Ref } from 'react'

import type { FilmHandle } from '@/hooks/use-film'

export type ShutterContent = {
  /** One word for each lens. An empty one shows the mark. Three or four read best. */
  words: readonly string[]
  /** What the last lens opens on, one entry for each line. */
  sentence: readonly string[]
  tagline: string
}

export type IrisShutterProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> &
  Partial<ShutterContent> & {
    /** @default true */
    playing?: boolean
    /** 1 is the speed of the film. @default 1 */
    speed?: number
    ref?: Ref<FilmHandle>
  }
