import type { ComponentProps } from 'react'

export type BudgetCategory = {
  name: string
  amount: number
  /** Any CSS colour. Used for the slice and its key in the Colour tone. */
  hue: string
}

export type BudgetDonutView = '3D' | 'Flat'
export type BudgetDonutTone = 'Colour' | 'Mono'

export type BudgetDonutProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The slices, clockwise from the top. */
  data?: readonly BudgetCategory[]
  /** The card's heading. */
  title?: string
  /** The category hues, or steps of the ink. */
  tone?: BudgetDonutTone
  /** The view it opens in; the segmented control switches it after that. */
  defaultView?: BudgetDonutView
  /** Px height of the walls in 3D. */
  depth?: number
  /** The hole as a percent of the outer radius. */
  hole?: number
  /** How the figure in the middle is written. */
  formatValue?: (value: number) => string
}

/** A spring per value, integrated by hand so one loop moves them all. */
export type Spring = { x: number; v: number; to: number }
export type Pt = [number, number]
