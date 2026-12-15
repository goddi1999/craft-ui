import type { ComponentProps } from 'react'

export type PhotoFanItem = {
  id: string
  src: string
  alt: string
  /** The pill that shows above the lifted photo. */
  label: string
}

export type PhotoFanProps = Omit<ComponentProps<'div'>, 'children' | 'onSelect'> & {
  /** Front photo first. */
  items: PhotoFanItem[]
  /** Px width of a photo; the whole fan scales with it. */
  cardWidth?: number
  /** Degrees the photos turn when the stack opens. */
  turn?: number
  /** Gap between two open photos, as a share of their width. */
  spread?: number
  /** How much the stack grows while the pointer is on the stage. */
  zoom?: number
  /** Keeps the fan open without a pointer. */
  open?: boolean
  /** Called when a photo is clicked. */
  onSelect?: (item: PhotoFanItem, index: number) => void
}
