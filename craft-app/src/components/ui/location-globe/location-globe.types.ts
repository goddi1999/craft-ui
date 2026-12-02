/** One pinned place on the globe and the card it opens. */
export type GlobeLocation = {
  id: string
  /** Card title, e.g. 'London Office'. */
  name: string
  /** Small line above the title, e.g. 'London, UK'. */
  place: string
  lat: number
  lng: number
  image: string
  imageAlt: string
  /** Where the card link goes. Without it the link calls `onVisit` only. */
  href?: string
  /** @default 'Visit website' */
  linkLabel?: string
}

/**
 * A dark three.js globe with glowing pins. Choosing a pin (click, prev / next, or the arrow
 * keys) flies the globe to it and slides in a card; closing the card zooms back out.
 */
export type LocationGlobeProps = {
  locations: readonly GlobeLocation[]
  /** Location whose card is open on mount; `null` starts zoomed out. @default null */
  defaultIndex?: number | null
  /** Slow idle spin while no card is open. @default true */
  autoRotate?: boolean
  /** Any CSS colour for the pins. @default '#f6d27a' */
  pinColor?: string
  /** Called with the chosen location, or `null` when the card closes. */
  onSelect?: (location: GlobeLocation | null, index: number | null) => void
  /** Called when the card link is pressed. */
  onVisit?: (location: GlobeLocation, index: number) => void
  className?: string
}
