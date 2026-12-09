import type { SphereGalleryItem, SphereTile } from './sphere-gallery.types'

const RAD = Math.PI / 180

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** The signed shortest turn from `from` to `to`, in degrees (-180..180]. */
export function turn(from: number, to: number) {
  const delta = ((((to - from) % 360) + 540) % 360) - 180
  return delta === -180 ? 180 : delta
}

/**
 * Rings of tiles on a sphere. Each ring sits one tile height (plus gap) above the last, and holds
 * as many tiles as its circumference fits, so tiles stay the same size from equator to the top.
 * Every other ring is offset half a tile, like bricks, and no photo sits next to itself.
 */
export function layoutSphere({
  items,
  radius,
  rows,
  tileWidth,
  tileHeight,
  gap,
}: {
  items: readonly SphereGalleryItem[]
  radius: number
  rows: number
  tileWidth: number
  tileHeight: number
  gap: number
}): SphereTile[] {
  if (!items.length) return []
  const step = (tileHeight + gap) / radius / RAD
  const tiles: SphereTile[] = []
  let next = 0
  let previous: SphereTile[] = []
  for (let ring = 0; ring < rows; ring += 1) {
    const lat = (ring - (rows - 1) / 2) * step
    const around = 2 * Math.PI * radius * Math.cos(lat * RAD)
    const count = Math.max(3, Math.floor(around / (tileWidth + gap)))
    const offset = ring % 2 ? 0.5 : 0
    const width = 360 / count
    const current: SphereTile[] = []
    for (let index = 0; index < count; index += 1) {
      const lon = (index + offset) * width
      // never the same photo as the tile beside it or the ones touching it in the ring below
      const banned = new Set(
        previous
          .filter((tile) => Math.abs(turn(tile.lon, lon)) < width * 1.6)
          .map((tile) => tile.item.id),
      )
      const before = current[current.length - 1]
      if (before) banned.add(before.item.id)
      if (index === count - 1 && current[0]) banned.add(current[0].item.id)
      let item = items[next % items.length]
      for (let tries = 0; tries < items.length && banned.has(item.id); tries += 1) {
        next += 1
        item = items[next % items.length]
      }
      next += 1
      current.push({ key: `${ring}-${index}`, item, lon, lat, ring })
    }
    tiles.push(...current)
    previous = current
  }
  return tiles
}

/**
 * How squarely a tile faces the viewer, from -1 (behind) to 1 (dead centre), for the sphere
 * turned by `yaw` and tipped by `pitch`. Mirrors the CSS transforms: the tile is pushed out
 * along z, tipped by its latitude, turned by its longitude, then the whole sphere is turned.
 */
export function facing(tile: Pick<SphereTile, 'lon' | 'lat'>, yaw: number, pitch: number) {
  const lat = tile.lat * RAD
  const lon = (tile.lon - yaw) * RAD
  const p = pitch * RAD
  const y = Math.sin(lat)
  const z = Math.cos(lat) * Math.cos(lon)
  return y * Math.sin(p) + z * Math.cos(p)
}

/** The tile closest to the front. */
export function frontTile(tiles: readonly SphereTile[], yaw: number, pitch: number) {
  let best = -1
  let bestFace = -Infinity
  tiles.forEach((tile, index) => {
    const face = facing(tile, yaw, pitch)
    if (face > bestFace) {
      bestFace = face
      best = index
    }
  })
  return best
}

/** The neighbour of `from` one step left/right in its ring, or in the ring above/below. */
export function neighbour(
  tiles: readonly SphereTile[],
  from: number,
  direction: 'left' | 'right' | 'up' | 'down',
) {
  const tile = tiles[from]
  if (!tile) return from
  if (direction === 'left' || direction === 'right') {
    const ring = tiles.filter((other) => other.ring === tile.ring)
    const at = ring.indexOf(tile)
    const next = ring[(at + (direction === 'right' ? 1 : -1) + ring.length) % ring.length]
    return tiles.indexOf(next)
  }
  const ring = tile.ring + (direction === 'up' ? 1 : -1)
  let best = from
  let bestTurn = Infinity
  tiles.forEach((other, index) => {
    if (other.ring !== ring) return
    const distance = Math.abs(turn(tile.lon, other.lon))
    if (distance < bestTurn) {
      bestTurn = distance
      best = index
    }
  })
  return best
}
