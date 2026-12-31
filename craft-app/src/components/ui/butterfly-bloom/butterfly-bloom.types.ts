import type { ComponentProps, Ref } from 'react'

/** What a track says: at this second, this value. */
export type Key = readonly [second: number, value: number]
export type Track = readonly Key[]

/** How far one cut-out part is from lying flat in the picture. All zero (scale one) is the picture. */
export type PartPose = {
  /** Turn about the hinge, out of the picture, in radians. */
  fold: number
  /** How far the part is rolled up towards its tip, in radians. */
  curl: number
  /** How far it is bent across, like a leaf along its rib, in radians. */
  cup: number
  /** How far the tip is wrung about the rib, in radians. */
  twist: number
  /** Turn about the hinge within the picture, in radians. */
  swing: number
  scale: number
  /** Creases, 0 to 1. */
  crumple: number
  /** How much of a tip that the picture cuts off is rounded away, 0 to 1. */
  tip: number
  /** How far the part is drawn in towards the body, 0 to 1. */
  draw: number
}

export type ButterflyBloomHandle = {
  /** Plays on from where it is, or from the start when it has ended. */
  play: () => void
  pause: () => void
  /** Shows one moment, in seconds, and stays there. */
  seek: (second: number) => void
}

export type ButterflyBloomProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** Starts by itself the first time it is on screen. @default true */
  autoPlay?: boolean
  /** Starts again after the last picture has stood for a while. @default false */
  loop?: boolean
  /** 1 is the speed of the reference. @default 1 */
  speed?: number
  /** The open wings keep breathing after the end. @default true */
  breathe?: boolean
  /** Off, only the picture is drawn, over the whole element: no panel and no floor. @default true */
  room?: boolean
  /** Folder with the cut-out parts. @default '/butterfly-bloom' */
  src?: string
  /** What the picture shows, for screen readers. */
  label?: string
  /** Called with the second that is on screen, for every drawn frame of the sequence. */
  onTimeChange?: (second: number) => void
  /** Called when it starts, and when it ends or is paused. */
  onPlayingChange?: (playing: boolean) => void
  /** Called with the canvas right after each frame is drawn, the only time it can be copied. */
  onFrame?: (canvas: HTMLCanvasElement) => void
  ref?: Ref<ButterflyBloomHandle>
}
