import type { ComponentProps, ReactNode } from 'react'

export type VrGlassesProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Count it up to turn the glasses round once. @default 0 */
  spins?: number
}

export type VrPutOnProps = ComponentProps<'div'> & {
  /** On, the glasses turn round and come to your eyes. Off, the same way back, quicker. */
  isOn: boolean
  /** What stands around you: seen past the glasses first, then through them. Fills the box. */
  room?: ReactNode
  /** What opens in the glasses: small in the lenses first, then in the room. Usable once on. */
  children?: ReactNode
  /** Count it up to turn the glasses round once while they are off. @default 0 */
  spins?: number
  /** 1 is the speed of the film. @default 1 */
  speed?: number
  /** Called when the children start to show: the moment for an opening of their own. */
  onOpen?: () => void
  /** Called when the glasses have arrived: `true` on your eyes, `false` back in the room. */
  onSettle?: (isOn: boolean) => void
}

/** What the page has to show while the glasses move. Everything that is not three.js. */
export type Sight = {
  /** Blur of the room in pixels, and its size. */
  blur: number
  zoom: number
  /** 0 is not there, 1 is open. It runs a little past 1 before it settles. */
  pop: number
  popOpacity: number
}

/** The two lenses on the screen, in pixels of the box. */
export type Eyes = { left: number; right: number; top: number; radius: number }

export type GlassesStage = {
  spin: () => void
  setWorn: (isWorn: boolean) => void
  setSpeed: (speed: number) => void
  /** Off, the glasses stand still and every change happens at once. */
  setAlive: (isAlive: boolean) => void
  turnBy: (dx: number, dy: number) => void
  dispose: () => void
}
