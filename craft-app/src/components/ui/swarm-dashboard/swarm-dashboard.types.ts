import type { ReactNode } from 'react'

import type { SwarmStageProps } from '@/components/ui/swarm-build'
import type { PaletteColor } from '@/lib/colors'

export type DashboardMetric = {
  id: string
  label: string
  value: number
  /** Writes the value, e.g. as money. @default whole numbers */
  format?: (value: number) => string
  /** Change against the period before, in percent. */
  change: number
  /** Points of the small line, oldest first. At least two. */
  history: readonly number[]
}

export type DashboardBar = { label: string; value: number }

export type DashboardTrend = {
  title: string
  /** What is counted, e.g. `runs`. Follows the number. */
  unit: string
  bars: readonly DashboardBar[]
}

export type DashboardEvent = { id: string; person: string; text: string; time: string }

export type DashboardProject = { id: string; tag: string; title: string; text: string }

export type DashboardAction = { label: string; onClick: () => void }

export type SwarmDashboardProps = Omit<SwarmStageProps, 'children' | 'mark' | 'title'> & {
  brand: string
  /** Shown while the cursors gather. @default the first letter of `brand` */
  mark?: ReactNode
  nav: readonly string[]
  activeNav: string
  onNavChange: (item: string) => void
  title: string
  description: string
  action?: DashboardAction
  periods: readonly string[]
  period: string
  onPeriodChange: (period: string) => void
  metrics: readonly DashboardMetric[]
  trend: DashboardTrend
  events: readonly DashboardEvent[]
  /** The search field in the top bar filters these. */
  projects: readonly DashboardProject[]
  /** Colour of the button and the charts. @default 'indigo' */
  accent?: PaletteColor
}
