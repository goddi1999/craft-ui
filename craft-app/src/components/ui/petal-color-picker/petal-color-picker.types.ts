import type { ComponentProps } from 'react'

/** One colour in the flower: a CSS colour and the name screen readers hear. */
export type PetalColor = { value: string; label: string }

/** Which ring a petal sits in, from the middle out. */
export type PetalRing = 'center' | 'inner' | 'outer'

/** A petal placed in the flower, in pixels from the disc centre. */
export type PlacedPetal = PetalColor & {
  ring: PetalRing
  x: number
  y: number
  size: number
  /** Position in keyboard order, centre first, then each ring out, clockwise from the top. */
  order: number
}

/**
 * `dock`: a button for a dark `PetalToolbar`. `drop`: the droplet on its own, no toolbar needed.
 * `wheel`: no button at all, the flower sits in the page and stays open.
 */
export type PetalColorPickerVariant = 'dock' | 'drop' | 'wheel'

/**
 * A toolbar button that blooms a round glass colour picker above itself: a white centre, a ring
 * of pastels and a ring of saturated petals. Hover or focus a petal to grow it, click it (or
 * press Enter) to pick, and the flower folds back into the button.
 */
export type PetalColorPickerProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** What shows besides the flower. @default 'dock' */
  variant?: PetalColorPickerVariant
  /** The picked colour (controlled). */
  value?: string
  /** The colour picked first (uncontrolled). @default the centre colour */
  defaultValue?: string
  /** Called with the picked colour value. */
  onValueChange?: (value: string) => void
  /** Saturated colours for the outer ring, clockwise from the top. @default 12 hues */
  outer?: PetalColor[]
  /** Pastel colours for the inner ring, clockwise from the top. @default 6 tints */
  inner?: PetalColor[]
  /** The colour in the middle. @default white */
  center?: PetalColor
  /** Diameter of the open disc in pixels. Every petal scales with it. @default 176 */
  size?: number
  /** Start with the flower open; a `wheel` always is. @default false */
  defaultOpen?: boolean
  /** Accessible name of the trigger. @default 'Colour' */
  label?: string
}

/** The dark pill the trigger sits in. */
export type PetalToolbarProps = ComponentProps<'div'>

/** A plain icon button for the same toolbar. */
export type PetalToolbarButtonProps = ComponentProps<'button'> & { label: string }
