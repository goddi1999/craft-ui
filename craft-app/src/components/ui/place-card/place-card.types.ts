import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

export type Place = {
  id: string
  name: string
  /** What it is, such as "Market". */
  kind: string
  /** Out of five. */
  rating?: number
  description?: string
  /** A photo. Without one, the place shows its icon. */
  image?: string
  icon: LucideIcon
}

export type PlaceCardProps = Omit<ComponentProps<'button'>, 'children'> & {
  place: Place
  /** A small line above the name, such as "Start here". */
  note?: ReactNode
  /** Marks the card as the one in focus. @default false */
  selected?: boolean
}

export type PlaceListProps = Omit<ComponentProps<'ol'>, 'children' | 'onChange'> & {
  places: readonly Place[]
  /** The id of the place in focus, if any. */
  value?: string
  onValueChange: (id: string) => void
}
