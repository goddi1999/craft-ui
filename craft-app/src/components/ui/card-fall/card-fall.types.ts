import type { ComponentPropsWithoutRef, ReactNode } from 'react'

export type CardFallImage = {
  src: string
  /** What the picture shows. */
  alt: string
  /** A line under the card in the grid. */
  caption?: string
  /** CSS `object-position`, for a picture whose subject is off centre. */
  position?: string
}

export type CardFallProps = Omit<ComponentPropsWithoutRef<'section'>, 'title'> & {
  /** In grid order. A list shorter than 18 starts over, so both columns stay full. */
  images: readonly CardFallImage[]
  /** The headline up to its last word. */
  title: ReactNode
  /** The last word: it lifts off as a card of its own and becomes a picture. */
  word: string
  /** The line under the headline. */
  lead?: ReactNode
  /** Buttons under the lead. */
  actions?: ReactNode
  /** Whether the two columns drift into the distance while nobody scrolls. */
  drift?: boolean
  /** Speed of the flight: 2 is twice as fast. */
  speed?: number
  /** How far the cards lean in flight: 0 keeps them straight, 1 is up to 15 degrees. */
  tilt?: number
  /** Between the opening and the grid: a heading, filters. */
  children?: ReactNode
}

export type CardFallMotion = Required<Pick<CardFallProps, 'drift' | 'speed' | 'tilt'>>

/** A place in a column: distance from its edge or the middle, height in the stage, card width. */
export type Station = readonly [x: number, y: number, width: number]

export type Side = -1 | 1

/** Centre, in pixels from the top left of the component. */
export type Point = { x: number; y: number }

export type Pose = Point & { scale: number; rotate: number }

export type Box = Point & { width: number; height: number }

export type Flight = {
  from: Point & { scale: number }
  to: Point
  /** Sideways swing in pixels. */
  bow: number
  /** Largest lean in degrees, with its direction. */
  lean: number
}
