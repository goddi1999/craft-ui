import type { ComponentProps, Ref } from 'react'

export type WheelCarouselItem = {
  id: string | number
  /** The text on the wheel. */
  label: string
  /** The photo shown while this item is selected. */
  image?: string
  /** What the photo shows. Falls back to the label. */
  alt?: string
}

/** The aspect ratio of the photo, such as '3/4' or '16/9'. */
export type WheelCarouselPhotoAspect = '3/4' | '1/1' | '4/3' | '16/9' | (string & {})

export type WheelCarouselHandle = {
  /** Spin to an item. Indexes past either end wrap around. */
  scrollToIndex: (index: number) => void
  next: () => void
  prev: () => void
  getSelectedIndex: () => number
  getSelectedItem: () => WheelCarouselItem | undefined
}

export type WheelCarouselProps = Omit<
  ComponentProps<'div'>,
  'children' | 'ref' | 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
> & {
  ref?: Ref<WheelCarouselHandle>
  /** The items on the wheel. */
  items?: readonly WheelCarouselItem[]
  /** Which side the photo sits on. @default 'left' */
  photoSide?: 'left' | 'right'
  /** Photo width, in % of the carousel. @default 36 */
  photoWidth?: number
  /** @default '3/4' */
  photoAspect?: WheelCarouselPhotoAspect
  /** Photo corner radius, in px. @default 16 */
  photoRadius?: number
  /** Seconds the photo takes to cross-fade. @default 0.45 */
  crossfade?: number
  /** Radius of the arc the labels sit on, in px. @default 330 */
  radius?: number
  /** Degrees between two labels on the arc. @default 14 */
  spacing?: number
  /** How many labels show on each side of the selected one. @default 7 */
  visibleItems?: number
  /** Where the arc's apex sits, in % of the list width. @default 20 */
  apexInset?: number
  /** Show the chevron next to the selected label. @default true */
  showMarker?: boolean
  /** Turns per px of mouse wheel. @default 0.007 */
  scrollSpeed?: number
  /** Turns per px of drag. @default 0.016 */
  dragSpeed?: number
  /** Settle on the nearest item when the wheel stops. @default true */
  snap?: boolean
  /** Keep spinning after a flick. @default true */
  momentum?: boolean
  /** Fade the labels out at the edges of the list. @default true */
  edgeFade?: boolean
  /** Size of the edge fade, in %. @default 30 */
  edgeFadeSize?: number
  /** The item selected at first. @default 0 */
  initialIndex?: number
  /** Classes for every label. */
  itemClassName?: string
  /** Called when the selected item changes. */
  onItemChange?: (item: WheelCarouselItem, index: number) => void
  /** Called when a label is clicked. */
  onItemClick?: (item: WheelCarouselItem, index: number) => void
}

/** The numbers the physics loop reads on every frame. */
export type WheelConfig = {
  total: number
  radius: number
  spacing: number
  visibleItems: number
  scrollSpeed: number
  dragSpeed: number
  snap: boolean
  momentum: boolean
  reduced: boolean
}
