import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

/** Which page the header shows: the one on the left, the middle, or the one on the right. */
export type GlideHeaderPage = 'start' | 'home' | 'end'

export type GlideHeaderItem = {
  label: string
  icon: LucideIcon
}

export type GlideHeaderProps = Omit<ComponentProps<'header'>, 'children'> & {
  /** The page behind the icon on the left. */
  start: GlideHeaderItem
  /** The page behind the icon on the right. */
  end: GlideHeaderItem
  /** The choices in the middle pill. */
  options: readonly string[]
  /** The picked choice, when controlled. */
  option?: string
  onOptionChange?: (option: string) => void
  /** The page shown, when controlled. */
  page?: GlideHeaderPage
  defaultPage?: GlideHeaderPage
  onPageChange?: (page: GlideHeaderPage) => void
}
