import { COLUMN_DEPTH, HALF_WIDTH } from './tunnel-gallery.constants'
import type { TunnelGalleryItem, TunnelScreen } from './tunnel-gallery.types'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** A small deterministic random, so the corridor is the same on every visit. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/** Heights on the wall a screen can hang at, top to bottom (px from eye level). */
const SLOTS = [-250, -80, 90]

/**
 * Screens along both walls: each column holds one to three screens at uneven heights and sizes,
 * mostly wide like TVs, a few square, set slightly in and out from the wall. The right wall is
 * offset half a column so the two sides never line up.
 */
export function layoutTunnel(items: readonly TunnelGalleryItem[], length: number): TunnelScreen[] {
  if (!items.length) return []
  const random = seeded(11)
  const screens: TunnelScreen[] = []
  let dealt = 0
  for (const side of [-1, 1] as const) {
    for (let column = 0; column < length; column += 1) {
      const count = random() < 0.25 ? 1 : random() < 0.7 ? 2 : 3
      const slots = [...SLOTS].sort(() => random() - 0.5).slice(0, count)
      for (const slot of slots) {
        const square = random() < 0.12
        const width = Math.round((square ? 150 : 230) * (0.8 + random() * 0.45))
        const height = Math.round(square ? width : width * 0.58)
        screens.push({
          key: `${side}-${column}-${slot}`,
          item: items[(dealt * 7 + column) % items.length],
          side,
          x: side * (HALF_WIDTH + (random() - 0.5) * 70),
          y: slot + (random() - 0.5) * 50,
          z: -column * COLUMN_DEPTH - (side > 0 ? COLUMN_DEPTH / 2 : 0) + (random() - 0.5) * 80,
          width,
          height,
        })
        dealt += 1
      }
    }
  }
  return screens
}

/**
 * Where something placed at `z` sits once the walk has gone `walked` px, looped so it is always
 * within one corridor length ahead of `near`. The jump happens behind the camera and deep in the
 * fog, so it is never seen.
 */
export function wrapDepth(z: number, walked: number, loop: number, near: number) {
  const m = (((z + walked - near) % loop) + loop) % loop
  return near - loop + m
}

/** 1 for a screen in the clear, falling to 0 deep in the fog and as it passes the camera. */
export function lightAt(z: number, loop: number, near: number, passFade: number, fogStart: number) {
  const ahead = near - z
  const fog = clamp((loop - ahead) / (loop * fogStart), 0, 1)
  const pass = clamp(ahead / passFade, 0, 1)
  return fog * fog * pass
}
