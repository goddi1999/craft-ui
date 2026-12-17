import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'

import { TILES } from './agent-map.constants'

export type MapTheme = 'light' | 'dark'

const PALETTES = {
  light: {
    land: '#e2f0c4',
    green: '#c3e29c',
    water: '#8fd3f4',
    building: '#d8e8b8',
    road: '#ffffff',
    roadEdge: '#cfe0ae',
  },
  dark: {
    land: '#1c2722',
    green: '#213329',
    water: '#16364a',
    building: '#24312b',
    road: '#3a4a43',
    roadEdge: '#18211d',
  },
} as const

const ROADS = [
  { id: 'minor', classes: ['minor', 'service', 'tertiary'], width: 5 },
  { id: 'major', classes: ['secondary', 'primary', 'trunk', 'motorway'], width: 10 },
]

const roadLayer = (
  id: string,
  classes: string[],
  color: string,
  width: number,
): LayerSpecification => ({
  id,
  type: 'line',
  source: 'tiles',
  'source-layer': 'transportation',
  filter: ['in', ['get', 'class'], ['literal', classes]],
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: {
    'line-color': color,
    'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, 0.4, 16, width],
  },
})

/** A quiet map without labels: land, green, water, buildings and roads. */
export function toMapStyle(theme: MapTheme): StyleSpecification {
  const paint = PALETTES[theme]
  const source = { source: 'tiles' } as const
  return {
    version: 8,
    sources: { tiles: { type: 'vector', url: TILES } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': paint.land } },
      {
        id: 'landcover',
        type: 'fill',
        ...source,
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
        paint: { 'fill-color': paint.green },
      },
      {
        id: 'park',
        type: 'fill',
        ...source,
        'source-layer': 'park',
        paint: { 'fill-color': paint.green },
      },
      {
        id: 'water',
        type: 'fill',
        ...source,
        'source-layer': 'water',
        paint: { 'fill-color': paint.water },
      },
      {
        id: 'building',
        type: 'fill',
        ...source,
        'source-layer': 'building',
        minzoom: 14,
        paint: { 'fill-color': paint.building },
      },
      ...ROADS.map(({ id, classes, width }) =>
        roadLayer(`${id}-edge`, classes, paint.roadEdge, width + 2),
      ),
      ...ROADS.map(({ id, classes, width }) => roadLayer(id, classes, paint.road, width)),
    ],
  }
}
