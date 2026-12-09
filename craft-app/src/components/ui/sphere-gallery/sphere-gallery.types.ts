import type { ComponentProps } from 'react'

export type SphereGalleryItem = {
  id: string
  src: string
  title: string
  /** A second line under the title, e.g. who made it. */
  subtitle?: string
}

export type SphereGalleryProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Repeated around the sphere until every tile has an image. */
  items: readonly SphereGalleryItem[]
  /** Sphere radius in px, before the sphere is fitted to the container width. @default 460 */
  radius?: number
  /** Rings of tiles, centred on the equator. @default 5 */
  rows?: number
  /** Tile size and the space between tiles, in px. @default 156 / 104 / 12 */
  tileWidth?: number
  tileHeight?: number
  gap?: number
  /** Idle spin in degrees per second; 0 stops it. Off under reduced motion. @default 6 */
  autoRotate?: number
  /** A tile was pressed (after it turns to the front), or Enter was pressed on the front tile. */
  onItemOpen?: (item: SphereGalleryItem) => void
  /** Shows the front tile's title and subtitle under the sphere. @default true */
  showCaption?: boolean
  /** Accessible name of the gallery. @default 'Gallery' */
  label?: string
}

/** One tile on the sphere: its place in degrees and the item it shows. */
export type SphereTile = {
  key: string
  item: SphereGalleryItem
  /** Longitude (around) and latitude (up), in degrees. */
  lon: number
  lat: number
  ring: number
}
