import type { ComponentProps, Ref } from 'react'

/** What a track says: at this second, this value. */
export type Key = readonly [second: number, value: number]
export type Track = readonly Key[]

/** From progress to value, both 0 to 1. */
export type DiveEase = (progress: number) => number

export type PixelDiveHandle = {
  /** Plays on from where it is, or from the start when it has ended. */
  play: () => void
  pause: () => void
  /** Shows one moment, in seconds, and stays there. */
  seek: (second: number) => void
}

export type PixelDiveProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** Starts by itself the first time it is on screen. @default true */
  autoPlay?: boolean
  /** Starts again after the end. @default true */
  loop?: boolean
  /** 1 is the speed of the reference. @default 1 */
  speed?: number
  /** Goes dark at the end. Off, the close-up stays and its beads keep floating. @default true */
  fade?: boolean
  /** Off, only the picture is drawn, over the whole element: no display and no floor. @default true */
  room?: boolean
  /** The easing of the dive. Left out, it is the curve measured in the reference. */
  ease?: DiveEase
  /** Folder with the cut-out objects. @default '/pixel-dive' */
  src?: string
  /** What the picture shows, for screen readers. */
  label?: string
  /** Called with the second that is on screen, for every drawn frame of the sequence. */
  onTimeChange?: (second: number) => void
  /** Called when it starts, and when it ends or is paused. */
  onPlayingChange?: (playing: boolean) => void
  /** Called with the canvas right after each frame is drawn, the only time it can be copied. */
  onFrame?: (canvas: HTMLCanvasElement) => void
  ref?: Ref<PixelDiveHandle>
}
