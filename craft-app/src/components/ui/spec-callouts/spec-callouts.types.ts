import type { ButtonHTMLAttributes, ReactNode } from 'react'

/** Where a callout leaves the button and where its chip lands. */
export type SpecPlacement = 'left' | 'top-right' | 'right' | 'bottom-left'

export type SpecRow = {
  property: string
  value: string
  /** A CSS colour shown as a dot before the row, for colour values. */
  swatch?: string
}

export type SpecCallout = {
  id: string
  placement: SpecPlacement
  rows: readonly SpecRow[]
}

/**
 * A button that shows its own spec on hover: connector lines draw out of it along rounded
 * elbows and labelled chips (font, radius, padding, background) fade in at their ends, then
 * retract on leave. Leave about 220 px either side and 90 px above and below for the chips.
 */
export type SpecCalloutsProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** The button label. @default 'Button' */
  children?: ReactNode
  /** The callouts, at most one per placement. Defaults to the button's own spec. */
  specs?: readonly SpecCallout[]
  /** Force the callouts open (or shut) instead of following hover and focus. */
  open?: boolean
  /** Classes for the wrapper; use `buttonClassName` for the button itself. */
  className?: string
  buttonClassName?: string
}
