import { DEFAULT_COLORS, GLOW_BASE_COLORS } from './siri-glow.constants'
import type { SiriGlowColor } from './siri-glow.types'

/**
 * One colour spread into a band that still flows: the base, a lighter and a deeper step of it and
 * a slight hue lean, repeated round the circle so the drift reads as light moving, not a flat ring.
 */
export function paletteFrom(base: string) {
  const light = `color-mix(in oklab, ${base} 55%, white)`
  const deep = `color-mix(in oklab, ${base} 80%, black)`
  const lean = `color-mix(in oklch shorter hue, ${base} 82%, #ff3b8d)`
  return [base, light, base, deep, lean, light, base, deep]
}

/** The colours for a `color` prop: the iOS rainbow, a palette name, or any CSS colour. */
export function resolveGlowColors(color: SiriGlowColor): readonly string[] {
  if (color === 'rainbow') return DEFAULT_COLORS
  const base = color in GLOW_BASE_COLORS ? GLOW_BASE_COLORS[color as keyof typeof GLOW_BASE_COLORS] : color
  return paletteFrom(base)
}

/** Colours spread evenly round a circle, closing back on the first. `at` centres it (CSS position). */
export function conicFrom(colors: readonly string[], at = 'center') {
  const stops = [...colors, colors[0]].map(
    (color, index, all) => `${color} ${((index / (all.length - 1)) * 360).toFixed(1)}deg`,
  )
  return `conic-gradient(from 0deg at ${at}, ${stops.join(', ')})`
}

/**
 * Copies a live element for the ripple lens: same size, placed over the original inside `host`.
 * Positions are measured against `host`'s parent, which is never transformed (the host itself is
 * scaled for the lens).
 * The copy is inert and hidden from assistive tech; ids are dropped so nothing is duplicated.
 */
export function cloneInto(source: HTMLElement, host: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement
  copy.removeAttribute('id')
  copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'))
  const from = source.getBoundingClientRect()
  const to = (host.parentElement ?? host).getBoundingClientRect()
  Object.assign(copy.style, {
    position: 'absolute',
    left: `${from.left - to.left}px`,
    top: `${from.top - to.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: '0',
  })
  host.replaceChildren(copy)
}
