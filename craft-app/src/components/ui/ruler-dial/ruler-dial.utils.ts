import {
  CENTER,
  FADE_FROM,
  REACH,
  RUBBER,
  TICK_BASE,
  TICK_GAP,
  TICK_HEIGHT,
  TICK_SHRINK,
} from './ruler-dial.constants'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Lets the ruler be pulled a little past its ends, with resistance. */
export const rubber = (position: number, min: number, max: number) => {
  const inside = clamp(position, min, max)
  return inside + (position - inside) * RUBBER
}

/** The ticks near the needle; the same few lines are reused however long the ruler is. */
export const SLOTS = Array.from({ length: REACH * 2 + 1 }, (_, index) => index - REACH)

/** Where one tick is drawn while the needle points at `position`. */
export const tickAt = (slot: number, position: number, min: number, max: number) => {
  const tick = Math.round(position) + slot
  const offset = tick - position
  const distance = Math.abs(offset)
  const fade = clamp((REACH - distance) / (REACH - FADE_FROM), 0, 1)
  return {
    x: CENTER + offset * TICK_GAP,
    y: TICK_BASE - TICK_HEIGHT * Math.max(0.12, 1 - distance * TICK_SHRINK),
    opacity: tick < min || tick > max ? 0 : fade,
  }
}
