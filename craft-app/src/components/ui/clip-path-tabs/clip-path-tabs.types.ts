import type { ComponentType, SVGProps } from 'react'

export type ClipPathTab = {
  id: string
  label: string
  /** An icon component such as one from lucide-react. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>
}

/**
 * A row of tabs with a blue pill that slides between them. The pill is a second, blue copy of
 * the whole row clipped down to the active tab, so the label colour flips exactly at the pill's
 * edge as it passes over a tab.
 */
export type ClipPathTabsProps = {
  tabs: readonly ClipPathTab[]
  /** Controlled active tab id. Pair with `onValueChange`. */
  value?: string
  /** Starting tab when uncontrolled. Defaults to the first tab. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Accessible name of the tab list. */
  'aria-label'?: string
  className?: string
}
