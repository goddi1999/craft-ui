import { useMemo } from 'react'

import { cn } from '@/lib/utils'

import { PLACES_PADDING, PRESS } from './agent-map.constants'
import type { AgentPlacesMapProps } from './agent-map.types'
import { MapFrame } from './MapFrame'
import { MapPin } from './MapPin'
import { useCamera } from './use-camera'
import { useMap } from './use-map'

/** Places that an agent found, as pins with their rating. The camera goes to the one in focus. */
export function AgentPlacesMap({ places, value, onValueChange, ...props }: AgentPlacesMapProps) {
  // the camera moves when this changes, so it has to stay the same between renders
  const points = useMemo(() => places.map(({ point }) => point), [places])
  const { canvas, map } = useMap(points)
  const focus = places.find(({ id }) => id === value)
  useCamera(map, { points, focus, padding: PLACES_PADDING })

  return (
    <MapFrame aria-label="Places on a map" {...props} canvas={canvas} map={map}>
      {map &&
        places.map((place) => {
          const chosen = place === focus
          return (
            <MapPin key={place.id} map={map} point={place.point} layer={chosen ? 3 : 1}>
              <button
                type="button"
                data-slot="agent-map-pin"
                aria-label={place.name}
                aria-pressed={chosen}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold shadow-md transition-[scale,background-color,color] duration-200 ease-out',
                  PRESS,
                  chosen
                    ? 'scale-110 bg-neutral-900 text-white'
                    : 'bg-white text-neutral-900 hover:scale-105',
                )}
                onClick={() => onValueChange(place.id)}
              >
                {place.rating?.toFixed(1) ?? <place.icon className="size-4" />}
              </button>
            </MapPin>
          )
        })}
    </MapFrame>
  )
}
