import type { ComponentProps, ReactNode, RefObject } from 'react'

/** `ended`: the last slide has had its time, and the button starts over from the first. */
export type HighlightsStatus = 'playing' | 'paused' | 'ended'

export type HighlightsContextValue = {
  id: string
  labels: readonly string[]
  /** The chosen slide. It changes the moment a slide change begins. */
  index: number
  /** The slide whose clip plays. It follows `index` halfway through the slide change. */
  mediaIndex: number
  status: HighlightsStatus
  /** The gallery is on screen and its clips may run. */
  isActive: boolean
  /** The viewer pressed pause: the clip stands still too. */
  isHeld: boolean
  viewportRef: RefObject<HTMLDivElement | null>
  fillRef: RefObject<HTMLSpanElement | null>
  goTo: (index: number) => void
  toggle: () => void
}

export type HighlightsCarouselProps = ComponentProps<'section'> & {
  /** One name per slide, in order. They label the dots. */
  labels: readonly string[]
  /**
   * How long a slide stays, in ms.
   * @defaultValue 6150
   */
  duration?: number
  /**
   * Starts by itself when it comes on screen. Never under reduced motion.
   * @defaultValue true
   */
  autoPlay?: boolean
  /** Called when a slide change begins. */
  onIndexChange?: (index: number) => void
}

/** On narrow screens every caption moves to the top centre. */
export type HighlightsCaptionPlacement = 'top' | 'top-right' | 'left'

export type HighlightsCaptionProps = ComponentProps<'p'> & {
  /** @defaultValue "top" */
  placement?: HighlightsCaptionPlacement
}

export type HighlightsImageProps = ComponentProps<'img'>

export type HighlightsVideoProps = Omit<ComponentProps<'video'>, 'ref'> & {
  /** Shown instead when the clip cannot be loaded, usually a HighlightsImage. */
  fallback?: ReactNode
}

export type HighlightsControlsProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** What the button says to screen readers. */
  playLabel?: string
  pauseLabel?: string
  replayLabel?: string
}
