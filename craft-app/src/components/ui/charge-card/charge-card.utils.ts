import { FULL_KICK_CHANGE, MIN_FILL } from './charge-card.constants'
import type { ChargeOrientation } from './charge-card.types'

export const clampLevel = (level: number) => Math.min(100, Math.max(0, level))

/** How hard a change hits the number, 0 to 1. */
export const toKickStrength = (change: number) => Math.min(1, Math.abs(change) / FULL_KICK_CHANGE)

/** How far the bar is uncovered, and how far its glow reaches. */
export const toFill = (level: number, orientation: ChargeOrientation) => {
  const fill = level === 0 ? 0 : Math.max(level, MIN_FILL)
  const rest = `${100 - fill}%`
  return orientation === 'vertical'
    ? { clipPath: `inset(${rest} 0 0 0 round 1rem)`, transform: `scaleY(${fill / 100})` }
    : { clipPath: `inset(0 ${rest} 0 0 round 1rem)`, transform: `scaleX(${fill / 100})` }
}
