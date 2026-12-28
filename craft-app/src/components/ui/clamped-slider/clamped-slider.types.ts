import type { ComponentProps } from 'react'

export type ClampedSliderProps = Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'children'
> & {
  /** What the slider sets. Read out by screen readers. */
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** @default 0 */
  min?: number
  /** @default 10 */
  max?: number
  /** @default 1 */
  step?: number
  /** The word after the number, e.g. `days`. */
  unit?: string
  /** Width of the pill at `min`, in px. Make it wide enough for the number and its unit. @default 96 */
  minPill?: number
  disabled?: boolean
  /** Adds a hidden input, so the value is sent with a form. */
  name?: string
}
