import { BACK_HUE_START, BACK_HUE_STEP, TRAIL_STOPS } from './smear-card-stack.constants'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Eases a raw drag towards `max` so a long pull keeps giving, less and less. */
export function rubberBand(distance: number, max: number) {
  return Math.sign(distance) * max * (1 - Math.exp(-Math.abs(distance) / max))
}

export function backColor(n: number) {
  const hue = (((BACK_HUE_START + n * BACK_HUE_STEP) % 360) + 360) % 360
  return `hsl(${hue} 86% 70%)`
}

function hexToRgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

/** Colour along the smear, 0 at the far end and 1 next to the card. */
export function trailColor(t: number) {
  const scaled = clamp(t, 0, 1) * (TRAIL_STOPS.length - 1)
  const index = Math.min(Math.floor(scaled), TRAIL_STOPS.length - 2)
  const mix = scaled - index
  const from = hexToRgb(TRAIL_STOPS[index])
  const to = hexToRgb(TRAIL_STOPS[index + 1])
  const [r, g, b] = from.map((channel, i) => Math.round(channel + (to[i] - channel) * mix))
  return `rgb(${r} ${g} ${b})`
}
