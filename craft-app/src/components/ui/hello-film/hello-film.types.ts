import type { ComponentProps, ReactNode } from 'react'

import type { PaletteColor } from '@/lib/colors'

export type Draw = (frame: number) => void

export type FilmStageHandle = { show: Draw }

/** Left, top, right, bottom. */
export type Edges = readonly [left: number, top: number, right: number, bottom: number]

export type FilmPlayerProps = Omit<ComponentProps<'figure'>, 'children'> & {
  /** What the film shows, for screen readers. */
  label: string
  /** First and last frame, at 30 per second. */
  from?: number
  to?: number
  /** The frame that is shown when nothing may move. */
  still?: number
  /** The part of the 1920 × 1080 stage that is shown: x, y, width, height. */
  crop?: readonly [x: number, y: number, width: number, height: number]
  /** The one colour of the film. Dark colours are lifted until they read on black. */
  accent?: PaletteColor
  /** Plays while it is on screen. */
  autoPlay?: boolean
  loop?: boolean
  /** 1 is the speed of the original. */
  speed?: number
  /** `bar` has a play button and a slider, `button` only the play button. */
  controls?: 'bar' | 'button'
  /** Stands next to the play button when `controls` is `button`. */
  caption?: ReactNode
  /** Lies exactly over the picture, for parts that are drawn on a canvas. They use `usePart` too. */
  overlay?: ReactNode
  /** The parts of the film. Each draws itself. */
  children: ReactNode
}

export type HelloFilmProps = Omit<
  FilmPlayerProps,
  'children' | 'label' | 'from' | 'to' | 'still' | 'crop' | 'caption' | 'controls'
> & {
  label?: string
  /** The sentence that types itself, word by word. The last word is selected and deleted. */
  words?: readonly string[]
  /** Index of the word that is written in the accent. */
  highlight?: number
}

export type FilmPart = {
  id: string
  name: string
  /** What moves, in one line. */
  motion: string
  from: number
  to: number
  still: number
  crop: readonly [number, number, number, number]
  children: ReactNode
}
