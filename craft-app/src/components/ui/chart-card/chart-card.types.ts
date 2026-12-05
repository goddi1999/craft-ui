import type { ComponentProps, ReactNode } from 'react'

import type { ChartColor } from './chart-card.constants'

export type ChartCardTone = 'up' | 'down' | 'neutral'

export type ChartCardDelta = { label: string; tone: ChartCardTone }

export type ChartCardProps = ComponentProps<'section'> & {
  /** A palette colour (or any CSS colour); children read it as `var(--chart-card-accent)`. @default 'blue' */
  accent?: ChartColor | (string & {})
}

export type ChartCardHeaderProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Small label over the figure, e.g. the card title or the hovered item. */
  label: ReactNode
  /** The headline number; it counts up to each new value. */
  value: number
  /** Formats the counted number, e.g. currency or a unit. @default toLocaleString */
  format?: (value: number) => string
  delta?: ChartCardDelta
  /** Muted line under the figure, e.g. "vs last week". */
  caption?: ReactNode
  /** Top-right slot, e.g. a `ChartCardPeriod` or a legend. */
  action?: ReactNode
  /** Change it to replay the fade, e.g. the hovered index. */
  valueKey?: string | number
}

export type ChartCardPeriodProps<T extends string> = {
  periods: readonly T[]
  value: T
  onValueChange: (value: T) => void
  className?: string
}

export type ChartCardTile = {
  label: string
  value: ReactNode
  hint?: ReactNode
  /** Square swatch before the label, e.g. the series colour. */
  color?: ChartColor | (string & {})
}

export type ChartCardTilesProps = Omit<ComponentProps<'div'>, 'children'> & {
  tiles: ChartCardTile[]
}
