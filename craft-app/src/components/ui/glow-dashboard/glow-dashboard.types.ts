import type { LucideIcon } from 'lucide-react'

import type { GlowStageProps } from '@/components/ui/glow-reveal'

export type GlowDashboardProps = Omit<GlowStageProps, 'children'>

export type NavItem = { label: string; icon: LucideIcon; tag?: 'Soon' | 'New' }

export type Metric = {
  label: string
  value: string
  before: string
  /** Change in percent against the period before. */
  change: number
}

export type PageRow = { path: string; views: string; time: string; bounce: string }

export type SourceRow = { label: string; visits: number }

export type CountryRow = { label: string; code: string; visitors: number }
