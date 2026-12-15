import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import type { TEXT_ANATOMY_COLORS } from './text-anatomy.constants'

export type TextAnatomyColor = (typeof TEXT_ANATOMY_COLORS)[number]

export type TextAnatomyPart = {
  id: string
  /** Shown under the bracket, and the name of its icon button. */
  label: string
  icon: LucideIcon
  /** The stretch of `text` this part stands for. Parts may overlap. */
  match: string
}

export type TextAnatomyProps = Omit<ComponentProps<'div'>, 'children' | 'onSelect'> & {
  text: string
  parts: TextAnatomyPart[]
  /** Accent token the picked part is painted in. */
  accent?: TextAnatomyColor
  /** Id of the part that is lit, when controlled; `null` for none. */
  active?: string | null
  /** Called when a part is hovered or focused, and with `null` on the way out. */
  onActiveChange?: (id: string | null) => void
  /** Called when an icon is clicked. */
  onSelect?: (part: TextAnatomyPart) => void
}
