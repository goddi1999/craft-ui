import type { RampOptions, RampSwatch } from './swatch-ramp.types'

/** A run of HSL swatches at one hue: a grey ramp by default. */
export function ramp({ count = 12, hue = 0, saturation = 0, from = 25, to = 94 }: RampOptions = {}): RampSwatch[] {
  return Array.from({ length: count }, (_, index) => {
    const lightness = Math.round(from + ((to - from) * index) / Math.max(1, count - 1))
    const value = `hsl(${hue}, ${saturation}%, ${lightness}%)`
    return { color: value, label: value }
  })
}

/**
 * How much a swatch lifts, 0 to 1, for a pointer `distance` pixels away. A cosine bell: flat at
 * the top so the swatch under the pointer and its closest neighbour read as one rise, then a
 * soft tail out to `threshold`.
 */
export function falloff(distance: number, threshold: number) {
  const x = Math.min(1, Math.abs(distance) / threshold)
  return 0.5 + 0.5 * Math.cos(Math.PI * x)
}

/** Lightness from an `hsl()` string, to pick a readable label colour. Falls back to 50. */
export function lightnessOf(color: string) {
  const match = /(\d+(?:\.\d+)?)%\s*\)\s*$/.exec(color)
  return match ? Number(match[1]) : 50
}
