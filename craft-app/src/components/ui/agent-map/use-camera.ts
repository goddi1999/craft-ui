import type { Map as MapLibreMap, PaddingOptions } from 'maplibre-gl'
import { useReducedMotion } from 'motion/react'
import { useEffect } from 'react'

import { FLY_MS, MAX_ZOOM, PLACE_ZOOM } from './agent-map.constants'
import type { MapPlace, MapPoint } from './agent-map.types'
import { toBounds } from './agent-map.utils'

type Camera = {
  /** What has to be in view while no place is in focus. */
  points: readonly MapPoint[]
  focus?: MapPlace
  padding: PaddingOptions
}

/** Flies to the place in focus, or to where all points can be seen, and stays there on a resize. */
export function useCamera(map: MapLibreMap | null, { points, focus, padding }: Camera) {
  const reduced = useReducedMotion() === true

  useEffect(() => {
    if (!map) return
    const go = (duration: number) => {
      if (focus) map.easeTo({ center: focus.point, zoom: PLACE_ZOOM, duration })
      else map.fitBounds(toBounds(points), { padding, maxZoom: MAX_ZOOM, duration })
    }
    const handleResize = () => go(0)
    go(reduced ? 0 : FLY_MS)
    map.on('resize', handleResize)
    return () => void map.off('resize', handleResize)
  }, [map, points, focus, padding, reduced])
}
