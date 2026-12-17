import type { LngLatBoundsLike } from 'maplibre-gl'

import type { MapPoint } from './agent-map.types'

/** The box around a set of points. */
export function toBounds(points: readonly MapPoint[]): LngLatBoundsLike {
  const longitudes = points.map(([longitude]) => longitude)
  const latitudes = points.map(([, latitude]) => latitude)
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ]
}

/** The first `share` of a path by its length, so that a line grows at an even speed. */
export function toPartialPath(path: readonly MapPoint[], share: number): MapPoint[] {
  const steps = path
    .slice(1)
    .map(([longitude, latitude], i) => Math.hypot(longitude - path[i][0], latitude - path[i][1]))
  let left = steps.reduce((sum, step) => sum + step, 0) * share
  const partial: MapPoint[] = [path[0]]
  for (const [i, step] of steps.entries()) {
    const [from, to] = [path[i], path[i + 1]]
    if (left < step) {
      const t = left / step
      partial.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t])
      break
    }
    partial.push(to)
    left -= step
  }
  return partial
}
