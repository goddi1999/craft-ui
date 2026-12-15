import type { ComponentProps } from 'react'

import type { FIREFLY_COLORS } from './firefly-loader.constants'

export type FireflyColor = (typeof FIREFLY_COLORS)[number]

export type FireflyLoaderProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** How many resting dots there are, at least 2. */
  count?: number
  /** Px diameter of a resting dot; the spacing and goo scale with it. */
  size?: number
  /** Seconds for one pass from end to end. */
  duration?: number
  /** Accent token of the resting dots. */
  color?: FireflyColor
  /** Accent token of the firefly and its glow. */
  glow?: FireflyColor
  /** What screen readers announce. */
  label?: string
}
