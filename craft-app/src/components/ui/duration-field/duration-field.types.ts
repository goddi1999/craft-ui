import type { ComponentProps } from 'react'

export type DurationUnit = 'hours' | 'minutes'

export type DurationFieldProps = Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'children'
> & {
  /** What the time is for, for screen readers. */
  label?: string
  /** The time in minutes. Leave out to let the field hold it. */
  value?: number
  defaultValue?: number
  /** Called for each new time, also while a column rolls. */
  onValueChange?: (minutes: number) => void
  /** How many minutes the buttons, the arrow keys and one row of the column stand for. */
  step?: number
  /** The longest time. */
  maxHours?: number
  /** Times to pick below the field, in minutes. An empty list leaves the row out. */
  presets?: readonly number[]
  /** Colour of the ring, the caret and the active unit. */
  accent?: string
  disabled?: boolean
  /** Sends the minutes with a form. */
  name?: string
}
