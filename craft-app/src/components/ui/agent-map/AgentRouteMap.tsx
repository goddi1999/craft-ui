import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

import { GLASS, ROUTE_PADDING } from './agent-map.constants'
import type { AgentRouteMapProps } from './agent-map.types'
import { MapFrame } from './MapFrame'
import { MapPin } from './MapPin'
import { useCamera } from './use-camera'
import { useMap } from './use-map'
import { useRouteLine } from './use-route-line'

const LABEL = 'my-3 block rounded-full px-3 py-1.5 text-sm whitespace-nowrap shadow-md'

/**
 * The way from one place to another. Choosing another way to travel draws its line from start to
 * end.
 */
export function AgentRouteMap({
  from,
  to,
  routes,
  value,
  onValueChange,
  focus,
  ...props
}: AgentRouteMapProps) {
  const { canvas, map } = useMap([from.point, to.point])
  const route = routes.find(({ id }) => id === value)
  if (!route) throw new Error(`AgentRouteMap: there is no route "${value}"`)
  useRouteLine(map, route)
  useCamera(map, {
    points: route.path,
    focus: [from, to].find(({ id }) => id === focus),
    padding: ROUTE_PADDING,
  })
  // the labels point away from each other, so neither covers the line
  const northwards = to.point[1] > from.point[1]

  return (
    <MapFrame aria-label={`From ${from.name} to ${to.name}`} {...props} canvas={canvas} map={map}>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          aria-label="How to get there"
          className={cn('absolute top-3 left-3 z-10 rounded-full pl-3.5', GLASS)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-2xl">
          {routes.map(({ id, label, icon: Icon, minutes }) => (
            <SelectItem key={id} value={id} className="rounded-xl">
              <Icon className="text-current" />
              <span className="font-medium">{label}</span>
              <span className="text-muted-foreground tabular-nums">{minutes} min</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {map && (
        <>
          <MapPin map={map} point={from.point}>
            <span className="relative grid size-5 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#2f7bf6]/40 [animation-duration:2.4s] motion-reduce:hidden" />
              <span className="relative size-5 rounded-full border-3 border-white bg-[#2f7bf6] shadow-md" />
            </span>
          </MapPin>
          <MapPin map={map} point={from.point} anchor={northwards ? 'top' : 'bottom'} layer={2}>
            <span className={cn(LABEL, 'bg-white text-neutral-900')}>{from.name}</span>
          </MapPin>
          <MapPin map={map} point={to.point}>
            <span className="block size-3 rounded-full border-2 border-white bg-neutral-900 shadow-md" />
          </MapPin>
          <MapPin map={map} point={to.point} anchor={northwards ? 'bottom' : 'top'} layer={3}>
            <span className={cn(LABEL, 'bg-neutral-900 text-white')}>
              {to.name} <span className="text-white/60 tabular-nums">{route.minutes} min</span>
            </span>
          </MapPin>
        </>
      )}
    </MapFrame>
  )
}
