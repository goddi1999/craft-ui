import type { ComponentType, SVGProps } from 'react'

export type ClipPathTab = {
  id: string
  label: string
  /** An icon component such as one from lucide-react. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>
}

export type ClipPathTabsLabels = 'always' | 'current'
export type ClipPathTabsDensity = 'default' | 'compact'

/** How one tab is drawn: with its label, as an icon only, or folded away. */
export type TabState = 'open' | 'icon' | 'gone'

/** Where a tab sits in the row, in px. */
export type TabBox = {
  state: TabState
  left: number
  width: number
  padding: number
  margin: number
}

/**
 * A row of tabs with a pill that slides between them. The pill is a second copy of the whole row
 * clipped down to one tab, so the label colour flips exactly at the pill's edge as it passes.
 *
 * Colours come from CSS variables that `className` can set: `--clip-tabs-pill`,
 * `--clip-tabs-on-pill`, `--clip-tabs-text`, `--clip-tabs-text-hover`. So do
 * `--clip-tabs-duration` and `--clip-tabs-ease`.
 */
export type ClipPathTabsProps = {
  tabs: readonly ClipPathTab[]
  /** Controlled active tab id. Pair with `onValueChange`. */
  value?: string
  /** Starting tab when uncontrolled. Defaults to the first tab. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /**
   * `current` shows the label only on the tab under the pill; the others are icons.
   * A tab without an icon always shows its label.
   * @default 'always'
   */
  labels?: ClipPathTabsLabels
  /** Folds away every tab but the one under the pill. @default false */
  collapsed?: boolean
  /** The pill follows the mouse and goes back to the active tab when it leaves. @default false */
  followPointer?: boolean
  /** `compact` has smaller text and less padding. @default 'default' */
  density?: ClipPathTabsDensity
  /** Accessible name of the tab list. */
  'aria-label'?: string
  className?: string
}
