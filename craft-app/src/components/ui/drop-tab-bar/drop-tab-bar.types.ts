import type { ComponentProps, ComponentType, SVGProps } from 'react'

import type { BuddyColor } from '@/components/ui/mushroom-buddy'

export type DropTabIcon = ComponentType<SVGProps<SVGSVGElement>>
export type DropTabColor = BuddyColor

export type DropTabItem = {
  id: string
  label: string
  /** An icon component such as one from lucide-react. */
  icon: DropTabIcon
  /** The colour of the drop that falls into it. */
  color: DropTabColor
}

export type Point = { x: number; y: number }

export type DropTabBarProps = Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> & {
  items: readonly DropTabItem[]
  /** Controlled active item id. Pair with `onValueChange`. */
  value?: string
  /** Starting item when uncontrolled. Defaults to the first. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** The field of pale icons the colour runs through. @default true */
  field?: boolean
  /** Accessible name of the bar. @default 'Sections' */
  'aria-label'?: string
}
