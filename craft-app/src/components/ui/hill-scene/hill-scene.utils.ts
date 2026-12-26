import type { HillPlacement } from './hill-scene.types'

/** A share of `b` in `a`, channel by channel, so that a theme can soften a palette colour. */
export function blend(a: string, b: string, share: number) {
  const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16)
  const mixed = [1, 3, 5].map((at) =>
    Math.round(channel(a, at) + (channel(b, at) - channel(a, at)) * share)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${mixed.join('')}`
}

/** The layout without the assets whose name starts with one of `kinds`, e.g. `'cloud'`. */
export const without = (layout: readonly HillPlacement[], ...kinds: string[]) =>
  layout.filter(({ asset }) => !kinds.some((kind) => asset.startsWith(kind)))
