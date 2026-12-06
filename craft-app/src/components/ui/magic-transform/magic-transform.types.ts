import type { ComponentProps, ReactNode } from 'react'

import type { PALETTE } from './magic-transform.constants'

export type MagicTransformColor = keyof typeof PALETTE

export type MagicTransformProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Stage height in px. @default 560 */
  height?: number
  /** Document card width in px. @default 220 */
  cardWidth?: number
  /** Document card height in px; the axis is as tall as the cards. @default 320 */
  cardHeight?: number
  /** Space between two documents on the conveyor, in px. @default 130 */
  spacing?: number
  /** Vertical pitch of the result rows, in px. @default 60 */
  gap?: number
  /** Seconds per document, which is also the time between two bursts. @default 4 */
  duration?: number
  /** Coloured squares in each burst. @default 18 */
  particles?: number
  /** Size of the tile on the axis, in px. @default 56 */
  centerSize?: number
  /** Axis, tile glow and the wash on the documents. @default 'purple' */
  axisColor?: MagicTransformColor
  /** Result chip colours top to bottom; particles reuse them. @default lime, pink, blue, orange, purple */
  colors?: readonly MagicTransformColor[]
  /** Glyph inside the tile. @default an atom */
  icon?: ReactNode
  /** Freeze the loop where it is. @default false */
  paused?: boolean
}

export type DocumentKind = 'form' | 'image'

export type ResultPose = {
  color: MagicTransformColor
  from: string
  to: string
}

export type Particle = {
  color: MagicTransformColor
  size: number
  alpha: number
  from: string
  to: string
}
