import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'

import { DRAW } from './agent-map.constants'
import type { MapPoint, MapRoute } from './agent-map.types'
import { toPartialPath } from './agent-map.utils'

type LineData = Exclude<Parameters<GeoJSONSource['setData']>[0], string>

const LINE = 'route'
const BLUE = '#2f7bf6'

const toLine = (coordinates: MapPoint[]): LineData => ({
  type: 'Feature',
  properties: {},
  geometry: { type: 'LineString', coordinates },
})

/** A change of theme loads a new style, which starts without the line: it is put back here. */
function addLine(map: MapLibreMap, route: MapRoute, coordinates: MapPoint[]) {
  map.addSource(LINE, { type: 'geojson', data: toLine(coordinates) })
  const layout = { 'line-cap': 'round', 'line-join': 'round' } as const
  map.addLayer({
    id: `${LINE}-edge`,
    type: 'line',
    source: LINE,
    layout,
    paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': route.dotted ? 0 : 0.9 },
  })
  map.addLayer({
    id: LINE,
    type: 'line',
    source: LINE,
    layout,
    paint: {
      'line-color': BLUE,
      'line-width': route.dotted ? 6 : 5,
      ...(route.dotted && { 'line-dasharray': [0, 1.8] }),
    },
  })
}

function removeLine(map: MapLibreMap) {
  for (const id of [LINE, `${LINE}-edge`]) if (map.getLayer(id)) map.removeLayer(id)
  if (map.getSource(LINE)) map.removeSource(LINE)
}

/** Draws the line of a route from start to end. */
export function useRouteLine(map: MapLibreMap | null, route: MapRoute) {
  const reduced = useReducedMotion() === true

  useEffect(() => {
    if (!map) return
    let drawn = reduced ? 1 : 0
    const draw = () => {
      if (!map.isStyleLoaded() && !map.getLayer('land')) return
      const source = map.getSource<GeoJSONSource>(LINE)
      const coordinates = toPartialPath(route.path, drawn)
      if (source) source.setData(toLine(coordinates))
      else addLine(map, route, coordinates)
    }
    draw()
    map.on('styledata', draw)
    const pen = reduced
      ? undefined
      : animate(0, 1, {
          ...DRAW,
          onUpdate: (share) => {
            drawn = share
            draw()
          },
        })
    return () => {
      pen?.stop()
      map.off('styledata', draw)
      // the map may be gone already when the component leaves
      if (map.style) removeLine(map)
    }
  }, [map, route, reduced])
}
