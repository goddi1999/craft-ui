import type { ComponentProps, ReactNode } from 'react'

export type WaitlistEntry = {
  name: string
  email: string
  team: boolean
}

export type WaitlistPiece = {
  id: string
  /** The artwork. It is decoration, so it is hidden from screen readers. */
  art: ReactNode
  /** Where its centre rests, in percent of the card: 0,0 is the top left corner. */
  x: number
  y: number
  /** Px width of the artwork. */
  width: number
  /** Degrees it rests at. */
  rotate: number
  /** How much it drifts with the pointer, 0 to 1; nearer pieces drift more. */
  depth: number
}

export type WaitlistCardProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  eyebrow: string
  title: string
  description: string
  benefits: readonly string[]
  /** Portraits before the line about who joined. */
  faces: readonly string[]
  joined: string
  /** The collage around the card. */
  pieces?: readonly WaitlistPiece[]
  /** Px the nearest piece drifts with the pointer, 0 to keep the collage still. */
  drift?: number
  /** Adds the person. The button waits for the promise, then the collage bursts. */
  onJoin?: (entry: WaitlistEntry) => void | Promise<void>
}
