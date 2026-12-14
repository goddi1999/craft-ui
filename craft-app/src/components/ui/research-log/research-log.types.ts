import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

/** Known brands draw their own mark; any other string becomes a letter monogram. */
export type ResearchBrand =
  'x' | 'reddit' | 'github' | 'youtube' | 'wikipedia' | 'news' | (string & {})

export type ResearchStatus = 'running' | 'done'

export type ResearchSource = {
  title: string
  /** e.g. `reddit.com`. Also picks the mark when `brand` is not set. */
  domain: string
  /** Makes the row a link that opens in a new tab. */
  href?: string
  brand?: ResearchBrand
  /** A lucide icon in a soft circle instead of the brand mark, e.g. `FileText`, `BookOpen`. */
  icon?: LucideIcon
}

export type ResearchStep = {
  id: string
  label: string
  /** Shown in a quoted chip after the label. */
  query?: string
  /**
   * Any lucide icon for the rail dot. Wins over `brand`. Without both: a magnifier for queries,
   * a globe otherwise.
   */
  icon?: LucideIcon
  /** Draws the brand mark in the rail dot when there is no `icon`. */
  brand?: ResearchBrand
  /** Muted note on the right, e.g. "7 posts". */
  meta?: string
  /** @default 'done' */
  status?: ResearchStatus
  sources?: ResearchSource[]
}

export type ResearchLogProps = Omit<ComponentProps<'div'>, 'children'> & {
  steps: ResearchStep[]
  /** Running shimmers the header. Defaults to running while any step is. */
  status?: ResearchStatus
  /** Seconds spent, shown as "Researched for 12s" once done. */
  duration?: number
  open?: boolean
  /** @default true */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Whether each step's source list starts expanded. @default false */
  defaultSourcesOpen?: boolean
}
