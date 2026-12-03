import type { ComponentProps, ReactNode } from 'react'

/**
 * A sideways-scrolling rail of cards on a grey page, with a tick ruler above that shows
 * which stretch is in view. The vertical wheel scrolls it sideways while it can still move.
 */
export type BlobCardRailProps = ComponentProps<'section'> & {
  /** Accessible name of the rail. @default 'Cards' */
  label?: string
  /** Ticks in the ruler above the rail. @default 16 */
  ticks?: number
}

/** One stop on the rail: an optional small caption above a white card of a set width. */
export type BlobCardRailItemProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** Small grey caption above the card. */
  title?: ReactNode
  /** Card width in rem. The height comes from the rail. @default 28 */
  width?: number
}

/**
 * A card with a big coloured disc behind its text. Point at the card and the disc swells and
 * trails the cursor on a spring; leave and it drifts back to its resting place.
 */
export type BlobCardProps = Omit<ComponentProps<'div'>, 'color'> & {
  /** @default '#fbff12' */
  color?: string
  /** Resting centre of the disc, as fractions of the card. @default [0.79, 0.44] */
  rest?: [number, number]
  /** Disc diameter at rest, as a share of the card's width. @default 0.6 */
  size?: number
  /** How much the disc grows while the pointer is over the card. @default 1.18 */
  grow?: number
  /** Show a small cross at the disc's centre. @default true */
  crosshair?: boolean
}

/**
 * A card that shows one big word and morphs it into the next, letter by letter, when it
 * scrolls into view, on hover, on focus or on click.
 */
export type LetterMorphCardProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** Words to cycle through. */
  words: string[]
  /** Ms between one letter changing and the next. @default 80 */
  stagger?: number
}
