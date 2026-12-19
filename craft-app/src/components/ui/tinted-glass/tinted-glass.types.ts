import type { ComponentProps, Ref } from 'react'

import type { FilmHandle } from '@/hooks/use-film'
import type { Uniforms } from '@/lib/shader-stage'

import type { SCENES } from './tinted-glass.constants'

export type TintedGlassScene = (typeof SCENES)[number]['name']

export type TintedGlassProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** One scene on repeat, or the whole film. @default 'all' */
  scene?: TintedGlassScene | 'all'
  /** @default true */
  playing?: boolean
  /** 1 is the speed of the film. @default 1 */
  speed?: number
  /** Up to six pictures behind the clock. Painted flowers fill the rest. */
  photos?: readonly string[]
  /** Told each time another scene begins. */
  onSceneChange?: (scene: TintedGlassScene) => void
  ref?: Ref<FilmHandle>
}

export type Frame = { scene: TintedGlassScene; uniforms: Uniforms; pictures: Record<string, string> }
