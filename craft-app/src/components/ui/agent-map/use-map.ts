import type { Map as MapLibreMap } from 'maplibre-gl'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

import { toMapStyle } from './agent-map.style'
import { MAX_ZOOM } from './agent-map.constants'
import type { MapPoint } from './agent-map.types'
import { toBounds } from './agent-map.utils'

/** Loads MapLibre when a map is first shown and keeps its colours in step with the theme. */
export function useMap(points: readonly MapPoint[]) {
  const canvas = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light'
  const start = useRef({ points, theme } as const)
  const [map, setMap] = useState<MapLibreMap | null>(null)

  useEffect(() => {
    let current: MapLibreMap | undefined
    let left = false
    void Promise.all([
      import('maplibre-gl'),
      import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'),
      import('maplibre-gl/dist/maplibre-gl.css'),
    ]).then(
      ([{ Map, setWorkerUrl }, worker]) => {
        if (left || !canvas.current) return
        // a bundler moves the worker away from where MapLibre looks for it
        setWorkerUrl(worker.default)
        current = new Map({
          container: canvas.current,
          style: toMapStyle(start.current.theme),
          bounds: toBounds(start.current.points),
          fitBoundsOptions: { padding: 60, maxZoom: MAX_ZOOM },
          // the page keeps scrolling: zooming takes a modifier key, moving takes two fingers
          cooperativeGestures: true,
          // the frame shows the credits itself, clear of the cards
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
        })
        setMap(current)
      },
      // without WebGL the plain ground stays; the places can still be read and chosen
      () => undefined,
    )
    return () => {
      left = true
      current?.remove()
      setMap(null)
    }
  }, [])

  useEffect(() => {
    map?.setStyle(toMapStyle(theme))
  }, [map, theme])

  return { canvas, map }
}
