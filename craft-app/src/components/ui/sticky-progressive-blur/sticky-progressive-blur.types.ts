import type { ComponentProps } from 'react'

/** Which edge of the viewport blurs. */
export type StickyProgressiveBlurPosition = 'top' | 'bottom' | 'both'
/** Which side the sticky copy sits on. */
export type StickyProgressiveBlurAlign = 'start' | 'end'

export type StickyProgressiveBlurProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Images that scroll through the blur. @default STICKY_PROGRESSIVE_BLUR_IMAGES */
  images?: readonly string[]
  /** Red tag above the heading. @default 'Craft of UI' */
  tag?: string
  /** Sticky heading. @default 'Bringing clarity to the art of UI development' */
  heading?: string
  /** Sticky body copy. */
  description?: string
  /** Call-to-action label; empty hides the button. @default 'Start seeing clearly' */
  ctaLabel?: string
  /** Call-to-action link. @default 'https://craftofui.dev' */
  ctaHref?: string
  /** Edge that blurs: the bottom, the top, or both. @default 'bottom' */
  position?: StickyProgressiveBlurPosition
  /** Copy on the left (`start`) or the right (`end`) of the images. @default 'start' */
  align?: StickyProgressiveBlurAlign
  /** Number of stacked backdrop-filter layers per edge. @default 5 */
  layers?: number
  /** Strongest blur in px, at the very edge. @default 40 */
  blur?: number
  /** Height of each blurred band, as % of the viewport. @default 45 */
  mask?: number
  /** Also fade the band into the page background, so images dissolve at the edge. @default false */
  fade?: boolean
  /** Image saturation, 0–1. @default 0.1 */
  saturate?: number
  /** Where the first image starts, as % of the viewport. @default 50 */
  padding?: number
  /** Image width and height in px. Defaults to a fluid 120–380px. */
  imageSize?: number
  /** Space between images in px. @default 96 */
  gap?: number
  /** Image corner radius in px. @default 6 */
  radius?: number
  /** Outline each blur layer and label the overlay. @default false */
  debug?: boolean
}
