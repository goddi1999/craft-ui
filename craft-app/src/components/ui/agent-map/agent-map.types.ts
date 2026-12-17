import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

/** Longitude, then latitude, as in GeoJSON. */
export type MapPoint = [longitude: number, latitude: number]

/** As much of a place as a map needs. */
export type MapPlace = {
  id: string
  name: string
  point: MapPoint
  /** Out of five. A pin shows it, or the icon without one. */
  rating?: number
  icon: LucideIcon
}

export type MapRoute = {
  id: string
  /** The way to travel, such as "Walk". */
  label: string
  icon: LucideIcon
  minutes: number
  path: readonly MapPoint[]
  /** Draws the line as dots, as maps do for a walk. */
  dotted?: boolean
}

type FrameProps = Omit<ComponentProps<'section'>, 'children' | 'onChange'>

export type AgentRouteMapProps = FrameProps & {
  from: MapPlace
  to: MapPlace
  routes: readonly MapRoute[]
  /** The id of the route that is drawn. */
  value: string
  onValueChange: (id: string) => void
  /** The id of the end to look at closely. Without it, the whole route is in view. */
  focus?: string
}

export type AgentPlacesMapProps = FrameProps & {
  places: readonly MapPlace[]
  /** The id of the place in focus. Without it, all places are in view. */
  value?: string
  onValueChange: (id: string) => void
}
