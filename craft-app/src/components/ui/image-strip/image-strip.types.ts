import type { ComponentProps } from 'react'

export type ImageStripItem = {
  id: string
  /** Caption above the panel, e.g. 'Clipping'. Shown upper-case after its number. */
  label: string
  image: string
  /** @default '' (the label names the panel) */
  alt?: string
}

/**
 * A horizontal strip of tall image panels, bottom-aligned, that you drag, flick or scroll
 * sideways. Each panel's size follows where it sits on screen: largest near the focus,
 * shrinking towards both edges, so the strip swells and settles as it moves.
 */
export type ImageStripProps = Omit<ComponentProps<'section'>, 'children'> & {
  items: ImageStripItem[]
  /** Width of the largest panel, in % of the strip's width. @default 32 */
  panelWidth?: number
  /** Width ÷ height of every panel. @default 2 / 3 */
  aspect?: number
  /** Size of a panel at the far edges, as a share of the largest. @default 0.24 */
  minScale?: number
  /** Where the largest panel sits, as a share of the strip's width. @default 0.45 */
  focus?: number
  /** Item at the focus at first. @default 0 */
  defaultIndex?: number
  /** Number the captions '01.', '02.'… @default true */
  numbered?: boolean
  /** Called when a different panel reaches the focus. */
  onIndexChange?: (index: number) => void
}
