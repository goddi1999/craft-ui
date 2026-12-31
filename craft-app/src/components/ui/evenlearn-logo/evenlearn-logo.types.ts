import type { ComponentProps } from 'react'

/** `mark` is the E alone, `wordmark` the whole name. */
export type EvenLearnLogoVariant = 'mark' | 'wordmark'

/**
 * `solid` is the plain logo. `outline` shows it as a drawing with the points of the pen tool.
 * `blueprint` adds the helper lines that hold the drawing.
 */
export type EvenLearnLogoLook = 'solid' | 'outline' | 'blueprint'

export type EvenLearnLogoProps = Omit<
  ComponentProps<'svg'>,
  'children' | 'viewBox' | 'ref' | 'fill' | 'stroke'
> & {
  /** @default 'wordmark' */
  variant?: EvenLearnLogoVariant
  /** @default 'solid' */
  look?: EvenLearnLogoLook
  /** Draws the logo once, when it first comes into view. The wordmark shows the E first. @default false */
  animated?: boolean
}
