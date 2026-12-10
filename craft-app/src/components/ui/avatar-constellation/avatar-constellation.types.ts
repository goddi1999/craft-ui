import type { ComponentProps, ReactNode } from 'react'

import type { CONSTELLATION_COLORS } from './avatar-constellation.constants'

/** A palette colour, or any CSS colour. */
export type AvatarConstellationColor = keyof typeof CONSTELLATION_COLORS | (string & {})

/** `soft`: a pastel of the colour. `solid`: the colour itself, flat and matte. */
export type AvatarConstellationTone = 'soft' | 'solid'

/** `plain`: a neutral tile that only colours its icon. */
export type AvatarConstellationTileTone = 'plain' | AvatarConstellationTone

export type AvatarConstellationShape = 'circle' | 'rounded' | 'square'

export type AvatarConstellationCenter = {
  /** Image URL of the avatar. */
  src: string
  /** Alt text for the avatar. */
  name: string
}

export type AvatarConstellationSatellite = {
  id: string
  /** An icon or any small element; svg children fill about half the tile. */
  node: ReactNode
  /** Centre of the tile, as a percentage of the stage width (0-100). */
  x: number
  /** Centre of the tile, as a percentage of the stage height (0-100). */
  y: number
  /** Diameter of the tile, as a percentage of the stage width. */
  size: number
  /**
   * 0 (far) to 1 (near). Nearer tiles move more with the pointer; above 0.6
   * the tile sits in front of the centre disc, otherwise it tucks behind it.
   * Defaults to 0.5.
   */
  depth?: number
  /** Accessible name. Without it the tile is decorative and hidden from assistive tech. */
  label?: string
  /** Colours the tile the way `tileTone` says. Without it the tile stays neutral. */
  color?: AvatarConstellationColor
}

export type AvatarConstellationProps = Omit<ComponentProps<'div'>, 'children'> & {
  center: AvatarConstellationCenter
  satellites: readonly AvatarConstellationSatellite[]
  /** Colour of the centre disc. Defaults to 'lavender'. */
  tint?: AvatarConstellationColor
  /** How strong the centre colour is. Defaults to 'soft'. */
  tone?: AvatarConstellationTone
  /** How tiles with a `color` wear it. Defaults to 'plain'. */
  tileTone?: AvatarConstellationTileTone
  /** Outline of the tiles. Defaults to 'circle'. */
  tileShape?: AvatarConstellationShape
  /** How far the tiles sit from the centre: 1 is as placed, below 1 is closer. Defaults to 1. */
  spread?: number
  /** Faint orbit rings in the centre colour. Defaults to false. */
  rings?: boolean
  /** Diameter of the centre disc as a percentage of the stage width. Defaults to 38. */
  centerSize?: number
  /** Slow orbit-like drift of every satellite. Defaults to true. */
  drift?: boolean
  /** Drift speed: 2 is twice as fast. Defaults to 1. */
  driftSpeed?: number
  /** Satellites follow the pointer, nearer ones more. Defaults to true. */
  parallax?: boolean
  /** Called when the centre avatar is activated, after the wave starts. */
  onCenterClick?: () => void
  /** Makes every tile a button. Give each satellite a `label`. */
  onSatelliteClick?: (satellite: AvatarConstellationSatellite) => void
  /** Shown above the stage, e.g. an eyebrow. */
  header?: ReactNode
  /** Shown below the stage, e.g. a title. */
  children?: ReactNode
  /** Classes for the square stage that holds the discs. */
  stageClassName?: string
}
