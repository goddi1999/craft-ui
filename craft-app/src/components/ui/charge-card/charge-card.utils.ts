import { MIN_FILL } from './charge-card.constants'
import type { ChargeOrientation } from './charge-card.types'

export const clampLevel = (level: number) => Math.min(100, Math.max(0, level))

/** What stands under the status: the level, and the time left when it is known. */
export const toSummary = (level: number, minutesLeft: number | undefined) =>
  minutesLeft === undefined ? [`${level}%`] : [`${level}%`, `${minutesLeft} min left`]

/** How far the bar is uncovered, and how far its glow reaches. */
export const toFill = (level: number, orientation: ChargeOrientation) => {
  const fill = level === 0 ? 0 : Math.max(level, MIN_FILL)
  const rest = `${100 - fill}%`
  return orientation === 'vertical'
    ? { clipPath: `inset(${rest} 0 0 0 round 1rem)`, transform: `scaleY(${fill / 100})` }
    : { clipPath: `inset(0 ${rest} 0 0 round 1rem)`, transform: `scaleX(${fill / 100})` }
}
