import type { ComponentProps } from 'react'

export type WifiConnectProps = Omit<ComponentProps<'svg'>, 'children' | 'viewBox'> & {
  /** False shows signal, Wi-Fi and battery. True folds them into the ring with the dots. */
  connecting: boolean
  /** 1 is the speed of the original. 0.5 plays it at half speed. */
  speed?: number
  /** The dots breathe while it is connecting. */
  pulse?: boolean
  /** False jumps to the end pose. Reduced motion does the same. */
  animated?: boolean
  /** What a screen reader says. Defaults to a text for each state. */
  label?: string
  /** Called when the motion has reached the new state. */
  onSettled?: (connecting: boolean) => void
}

export type Point = { x: number; y: number }

export type WifiPose = {
  bars: { x: number; y: number; height: number }[]
  battery: { width: number; radius: number; shown: boolean }
  nub: number
  glyph: string
  line: { dash: string; offset: number; shown: boolean }
}

/** The elements the timeline writes to. */
export type WifiNodes = {
  bars: SVGRectElement[]
  battery: SVGRectElement | null
  nub: SVGRectElement | null
  glyph: SVGGElement | null
  line: SVGPathElement | null
}
