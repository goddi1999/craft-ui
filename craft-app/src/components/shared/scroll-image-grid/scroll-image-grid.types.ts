import type { CSSProperties, ReactNode } from 'react'

export type ScrollImageGridTheme = 'system' | 'light' | 'dark'
export type ScrollImageGridStagger = 'range' | 'timing'

export type ScrollImageGridImage = {
  src: string
  alt: string
  /** `contain` shows a diagram whole, on white, instead of cropping it. @default 'cover' */
  fit?: 'cover' | 'contain'
}

export type ScrollImageGridProps = {
  /** `system` follows the page's `.dark` class. */
  theme?: ScrollImageGridTheme
  /** Run the scroll-linked animation; off shows the static end state. */
  enhanced?: boolean
  /** Pin the photo grid while its section scrolls past. */
  stick?: boolean
  /** Scale the centre photo down from full-viewport size. */
  center?: boolean
  /** Fade and scale the surrounding photo layers in. */
  layers?: boolean
  /** Stagger the layers by animation range or by easing curve. */
  stagger?: ScrollImageGridStagger
  /** 15 photos: 6 outer, 6 middle, 2 inner, then the centre one. Short lists repeat. */
  images?: ScrollImageGridImage[]
  /** The large words before the photos. */
  title?: ReactNode
  /** The word after them. */
  ending?: ReactNode
  className?: string
  style?: CSSProperties
}
