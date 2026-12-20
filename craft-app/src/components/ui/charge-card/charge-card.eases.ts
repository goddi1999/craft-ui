import { gsap } from 'gsap'

/**
 * GSAP's core eases for the fill, each with a duration that lets it play out: a bounce or an
 * elastic needs longer to settle than a plain curve. The names are GSAP's own, so any of them
 * reads like its docs (gsap.com/docs/v3/Eases).
 */
export const CHARGE_EASES = {
  'none': 0.6,
  'sine.out': 0.6,
  'power1.out': 0.6,
  'power2.out': 0.6,
  'power3.out': 0.6,
  'power4.out': 0.6,
  'circ.out': 0.6,
  'expo.out': 0.7,
  'back.out(1.7)': 0.7,
  'elastic.out(1,0.4)': 1.2,
  'bounce.out': 0.9,
  'steps(4)': 0.6,
} as const

export type ChargeEase = keyof typeof CHARGE_EASES

export const CHARGE_EASE_NAMES = Object.keys(CHARGE_EASES) as ChargeEase[]

// enough points that an elastic still reads as a smooth wobble
const SAMPLES = 60
const cache = new Map<ChargeEase, string>()

/**
 * The ease as a CSS `linear()` timing function: GSAP draws the curve once, the browser plays it,
 * so the bar keeps its CSS transition and stays interruptible.
 */
export function toCssEase(name: ChargeEase): string {
  const cached = cache.get(name)
  if (cached) return cached
  const ease = gsap.parseEase(name)
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => +ease(i / SAMPLES).toFixed(4))
  const css = `linear(${points.join(', ')})`
  cache.set(name, css)
  return css
}

/** The same ease as a function, for the number that counts along with the bar. */
export const toEaseFunction = (name: ChargeEase) => gsap.parseEase(name)
