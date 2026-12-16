import type { ComponentProps } from 'react'

import type { CHARGE_COLORS, CHARGE_ORIENTATIONS } from './charge-card.constants'

export type ChargeColor = keyof typeof CHARGE_COLORS

export type ChargeOrientation = (typeof CHARGE_ORIENTATIONS)[number]

export type ChargeCardProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** Battery level, 0 to 100. */
  level: number
  /** Lights the bar up and lets the glow breathe. */
  charging?: boolean
  /** Minutes until full, shown after the level while charging. */
  minutesLeft?: number
  /** The bar's light: plain white, an agent bot colour or an accent token. */
  color?: ChargeColor
  /** Lies down and fills to the right, or stands up and fills to the top. */
  orientation?: ChargeOrientation
}
