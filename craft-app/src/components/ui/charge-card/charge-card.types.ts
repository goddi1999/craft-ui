import type { ComponentProps, ReactNode } from 'react'

import type { LevelScale } from '@/lib/rating-scale'

import type { CHARGE_COLORS, CHARGE_ORIENTATIONS } from './charge-card.constants'
import type { ChargeEase } from './charge-card.eases'

export type ChargeColor = keyof typeof CHARGE_COLORS

export type ChargeOrientation = (typeof CHARGE_ORIENTATIONS)[number]

export type ChargeCardProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** Battery level, 0 to 100. */
  level: number
  /** Lights the bar up and lets the glow breathe. */
  charging?: boolean
  /** The line above the level. Left out, it tells whether the battery is charging. */
  status?: string
  /** Minutes until full, shown after the level while charging. */
  minutesLeft?: number
  /** The bar's light: plain white, any agent bot colour or an accent token. */
  color?: ChargeColor
  /** Lies down and fills to the right, or stands up and fills to the top. */
  orientation?: ChargeOrientation
  /**
   * How the level is read: `percent` marks 0, 50 and 100; `rating` names the four bands
   * Again, Hard, Good and Easy above the bar and lights up the one the level is in. @default 'percent'
   */
  scale?: LevelScale
  /** Another meter in place of the block of light. It brings its own size, name and value. */
  bar?: ReactNode
  /** GSAP ease when the level goes up, e.g. from Hard to Easy. @default 'power4.out' */
  riseEase?: ChargeEase
  /** GSAP ease when the level goes down, e.g. from Easy to Hard. @default 'power4.out' */
  fallEase?: ChargeEase
}
