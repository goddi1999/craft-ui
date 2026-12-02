import type { ComponentProps } from 'react'

/** One swatch: the CSS colour it paints and the text its raised card shows. */
export type RampSwatch = { color: string; label: string }

/**
 * A row of overlapping colour swatches. The swatch under the pointer (or keyboard focus) rises
 * into a taller, slightly tilted card showing its value, and its neighbours step up with it,
 * less the further away they sit.
 */
export type SwatchRampProps = Omit<ComponentProps<'div'>, 'onSelect'> & {
  /** The swatches, darkest first. @default a 12-step grey ramp from `ramp()` */
  swatches?: RampSwatch[]
  /** Heading above the ramp. Pass an empty string to hide it. @default 'greys.' */
  title?: string
  /** How far from the pointer, in pixels, a swatch still lifts. @default 120 */
  threshold?: number
  /** How far the nearest swatch rises, in pixels. @default 88 */
  travel?: number
  /** Tilt of the nearest swatch, in degrees. @default -5 */
  rotate?: number
  /** Visible height of the resting strip, in pixels. @default 64 */
  height?: number
  /** Horizontal step between swatches, in pixels. @default 52 */
  step?: number
  /** Called with the swatch picked by click, Enter or Space. */
  onSelect?: (swatch: RampSwatch, index: number) => void
}

/** Options for `ramp()`: a run of HSL lightness steps at one hue. */
export type RampOptions = {
  count?: number
  hue?: number
  saturation?: number
  /** Lightness of the first swatch, 0–100. */
  from?: number
  /** Lightness of the last swatch, 0–100. */
  to?: number
}
