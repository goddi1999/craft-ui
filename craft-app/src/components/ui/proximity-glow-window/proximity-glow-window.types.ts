import type { ReactNode } from 'react'

/** One draggable app icon and the colour it casts on the window border. */
export type GlowIconItem = {
  id: string
  /** Accessible name, e.g. 'Chat'. */
  label: string
  /** Colour of the light it casts. */
  color: string
  /** The tile's artwork. */
  icon: ReactNode
  /** Classes for the tile background. @default dark graphite */
  tileClassName?: string
  /** Resting centre as a share of the stage, 0–1. */
  x: number
  y: number
}

/**
 * A dark window surrounded by app icons. Each icon lights the nearest stretch of the window border
 * in its own colour, brighter and longer the closer it gets. Drag the icons (they spring home when
 * let go) or drag the window itself.
 */
export type ProximityGlowWindowProps = {
  /** @default chat, music, ring and alert icons round the window */
  icons?: readonly GlowIconItem[]
  /** How far, in px, an icon's light reaches. @default 170 */
  reach?: number
  /** Spring the icons back to their places when released. @default true */
  snapBack?: boolean
  /** Let the window be dragged too. @default true */
  draggableWindow?: boolean
  /** Content inside the window, under the title bar. */
  children?: ReactNode
  className?: string
}
