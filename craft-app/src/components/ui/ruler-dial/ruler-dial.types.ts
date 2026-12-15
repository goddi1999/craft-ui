import type { ComponentProps } from 'react'

export type RulerDialProps = Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> & {
  min?: number
  max?: number
  /** The picked value, when controlled. */
  value?: number
  /** The first value, when uncontrolled. */
  defaultValue?: number
  /** Called for every tick that passes the needle. */
  onValueChange?: (value: number) => void
  /** Called once the ruler is let go, with the value it will settle on. */
  onValueCommit?: (value: number) => void
  /** Least number of digits; shorter values get leading zeros. */
  digits?: number
  /** How far a flick carries on, 0 for none. */
  momentum?: number
  disabled?: boolean
}
