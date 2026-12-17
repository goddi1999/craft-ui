import type { PaddingOptions } from 'maplibre-gl'

export const TILES = 'https://tiles.openfreemap.org/planet'
export const CREDITS = [
  { name: 'OpenFreeMap', href: 'https://openfreemap.org' },
  { name: '© OpenStreetMap', href: 'https://www.openstreetmap.org/copyright' },
] as const

/** How long the camera travels and the line draws itself, in ms and s. */
export const FLY_MS = 900
export const DRAW = { duration: 0.8, ease: [0.77, 0, 0.175, 1] } as const

export const PLACE_ZOOM = 15.5
export const MAX_ZOOM = 16

/** Room for the controls that lie on the map. */
export const ROUTE_PADDING: PaddingOptions = { top: 104, right: 80, bottom: 80, left: 80 }
export const PLACES_PADDING: PaddingOptions = { top: 48, right: 48, bottom: 40, left: 48 }

/** Frosted glass that lies on the map. */
export const GLASS =
  'border border-white/40 bg-white/80 text-neutral-900 shadow-md backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/75 dark:text-neutral-50'
/** Press feedback for everything that can be pressed on the map. */
export const PRESS =
  'outline-none transition-transform duration-150 ease-out focus-visible:ring-3 focus-visible:ring-ring active:scale-97 motion-reduce:transition-none'
