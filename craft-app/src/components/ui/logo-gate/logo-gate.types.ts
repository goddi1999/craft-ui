import type { ReactNode } from 'react'

import type { FilmPlayerProps } from '@/components/ui/hello-film'

/**
 * The two halves of the mark as paths in a box of 230 × 276. Only M, L, C and Z in absolute x y
 * pairs, because every point is moved by itself while the halves swing in.
 */
export type Halves = readonly [left: string, right: string]

export type LogoGateProps = Omit<
  FilmPlayerProps,
  'children' | 'label' | 'from' | 'to' | 'still' | 'crop' | 'caption' | 'controls'
> & {
  label?: string
  /** Which part plays: the logo, the gate, or both in a row. */
  show?: 'film' | 'logo' | 'gate'
  /** Stands next to the mark. Its letters rise one after the other. */
  word?: string
  /** The line under the logo at the end. An empty text leaves it out. */
  tagline?: string
  halves?: Halves
  /** What the gate closes over: SVG on a stage of 1920 × 1080. */
  scene?: ReactNode
}
