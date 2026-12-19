import type { ComponentProps, ReactNode } from 'react'

export type HistoryPage = {
  id: string
  /** Shown in the strip above the page and used for its accessible name. */
  title: string
  /** A small mark next to the title (favicon). */
  icon?: ReactNode
  content: ReactNode
}

export type HistorySurface = 'auto' | 'light' | 'gray' | 'charcoal' | 'dark'
export type HistoryTint =
  | 'none'
  | 'ink'
  | 'brown'
  | 'red'
  | 'orange'
  | 'amber'
  | 'green'
  | 'turquoise'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'grey'
/** How the zooms, snaps and page turns move. */
export type HistoryFeel = 'smooth' | 'snappy' | 'bouncy'

export type HistoryOverviewProps = Omit<ComponentProps<'div'>, 'children'> & {
  pages: HistoryPage[]
  /** Controlled id of the page on screen. */
  current?: string
  /** @default the last page */
  defaultCurrent?: string
  onCurrentChange?: (id: string) => void
  /** How small pages get in the strip. @default 0.42 */
  overviewScale?: number
  /** The ground behind the pages. `auto` follows the theme. @default 'auto' */
  surface?: HistorySurface
  /** A colour mixed into the ground. @default 'none' */
  tint?: HistoryTint
  /** How the zooms, snaps and page turns move. @default 'smooth' */
  feel?: HistoryFeel
}
