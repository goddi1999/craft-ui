/** Where the rolling value sits: at the end of the label row, or riding above the thumb. */
export type DrumSliderReadout = 'end' | 'thumb'

/**
 * A range slider whose value is read out on 3D drums: every digit sits on its own ten-sided
 * wheel that spins to the next digit as you drag.
 */
export type DrumSliderProps = {
  /** Controlled value. Pair with `onValueChange`. */
  value?: number
  /** Starting value when uncontrolled. @default 42 */
  defaultValue?: number
  /** @default 0 */
  min?: number
  /** @default 100 */
  max?: number
  /** @default 1 */
  step?: number
  /** Text above the track; also the slider's accessible name. @default 'Amount' */
  label?: string
  /** Hide the visible label (it stays the accessible name). @default false */
  hideLabel?: boolean
  /** @default 'end' */
  readout?: DrumSliderReadout
  onValueChange?: (value: number) => void
  className?: string
}

export type DrumNumberProps = {
  value: number
  className?: string
}
