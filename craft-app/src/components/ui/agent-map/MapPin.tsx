import type { Map as MapLibreMap, Marker, PositionAnchor } from 'maplibre-gl'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import type { MapPoint } from './agent-map.types'

type MapPinProps = {
  map: MapLibreMap
  point: MapPoint
  anchor?: PositionAnchor
  /** Pins with a higher one lie on top. */
  layer?: number
  children: ReactNode
}

/** React content that stays on its point while the map moves. */
export function MapPin({ map, point, anchor = 'center', layer = 1, children }: MapPinProps) {
  const [node] = useState(() => document.createElement('div'))
  const [longitude, latitude] = point

  useEffect(() => {
    let marker: Marker | undefined
    let left = false
    void import('maplibre-gl').then(({ Marker }) => {
      if (left) return
      marker = new Marker({ element: node, anchor }).setLngLat([longitude, latitude]).addTo(map)
      // MapLibre names every marker "Map marker"; what is in it names itself
      for (const name of ['role', 'aria-label', 'tabindex']) node.removeAttribute(name)
    })
    return () => {
      left = true
      marker?.remove()
    }
  }, [map, node, anchor, longitude, latitude])

  useEffect(() => {
    node.style.setProperty('z-index', String(layer))
  }, [node, layer])

  return createPortal(children, node)
}
