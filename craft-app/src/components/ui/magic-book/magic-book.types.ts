import type { ComponentProps, ReactNode, Ref } from 'react'

import type { PALETTES } from './magic-book.constants'

export type MagicBookPalette = keyof typeof PALETTES
export type MagicBookState = 'idle' | 'playing' | 'done'

export type MagicBookHandle = {
  /** Open, flip, snap shut, spin. Resolves when the book is at rest again. */
  play: () => Promise<void>
  /** Show one moment, in seconds from the start, and stay there. */
  seek: (seconds: number) => void
}

export type MagicBookProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** What the open book reveals. It rises out of the spine and goes back before the book shuts. */
  children?: ReactNode
  /** Colours of the pages. @default 'prism' */
  palette?: MagicBookPalette
  /** Play once when it comes into view. @default false */
  autoPlay?: boolean
  /** Start again after a short rest. @default false */
  loop?: boolean
  /** Text on the button. @default 'Open the book' */
  buttonLabel?: ReactNode
  /** Hide the built-in button when you drive it through `ref`. @default true */
  showButton?: boolean
  onStateChange?: (state: MagicBookState) => void
  ref?: Ref<MagicBookHandle>
}

export type Rgb = readonly [number, number, number]
/** Three columns from spine to outer edge, in three rows from bottom to top. */
export type PageColors = readonly (readonly [Rgb, Rgb, Rgb])[]

/** The book at one moment. Angles are in radians, lengths in page widths. */
export type BookPose = {
  turn: number
  lift: number
  roll: number
  /** The middle of the book. */
  x: number
  y: number
  /** Height of the squash: 1 at rest. Width and depth follow, so the volume stays. */
  squash: number
  /** 0 closed, 1 open. */
  open: number
  /** Light of the whole book, 0 to 1. */
  glow: number
  /** How fast it spins, 0 to 1. */
  speed: number
  /** 0 hidden in the spine, 1 fully out. */
  reveal: number
  /** Direction of leaf `index` at `s`, 0 at the spine and 1 at the outer edge. 0 lies right. */
  angle: (index: number, s: number) => number
}
