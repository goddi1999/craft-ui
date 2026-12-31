import { animate } from 'motion/react'
import type { AnimationPlaybackControls } from 'motion/react'
import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { CHANGE_DURATION, SETTLE_DELAY } from './highlights-carousel.constants'
import {
  easeInOutQuad,
  easeOutCubic,
  easeOutQuint,
  getProgress,
  getStop,
  paintProgress,
} from './highlights-carousel.utils'

type HighlightsScrollOptions = {
  rootRef: RefObject<HTMLElement | null>
  viewportRef: RefObject<HTMLDivElement | null>
  index: number
  prefersReducedMotion: boolean
  /** The viewer moved the track by hand; called with the card that is nearest now. */
  onSwipe: (index: number) => void
}

/** Moves the track, and keeps dots and captions on its position. */
export function useHighlightsScroll({
  rootRef,
  viewportRef,
  index,
  prefersReducedMotion,
  onSwipe,
}: HighlightsScrollOptions) {
  const animation = useRef<AnimationPlaybackControls | null>(null)
  const ignoreScrollUntil = useRef(0)

  const setAnimation = (next: AnimationPlaybackControls | null) => {
    animation.current = next
    // mandatory snapping would pull every step in between back
    viewportRef.current?.toggleAttribute('data-animating', next !== null)
  }

  const write = (left: number) => {
    if (!viewportRef.current) return
    ignoreScrollUntil.current = performance.now() + SETTLE_DELAY
    viewportRef.current.scrollLeft = left
  }

  const stop = () => {
    animation.current?.stop()
    setAnimation(null)
  }

  const scrollTo = (next: number) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const wasMoving = animation.current !== null
    stop()

    const to = getStop(viewport, next)
    if (prefersReducedMotion) return write(to)

    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const ease = wasMoving ? easeOutQuint : isTouch ? easeOutCubic : easeInOutQuad
    setAnimation(
      animate(viewport.scrollLeft, to, {
        duration: CHANGE_DURATION / 1000,
        ease,
        onUpdate: write,
        onComplete: () => setAnimation(null),
      }),
    )
  }

  const paint = useEffectEvent(() => {
    const root = rootRef.current
    const viewport = viewportRef.current
    if (root && viewport) paintProgress(root, viewport)
  })

  const handleScroll = useEffectEvent(() => {
    paint()
    const viewport = viewportRef.current
    if (!viewport || animation.current || performance.now() < ignoreScrollUntil.current) return
    onSwipe(Math.round(getProgress(viewport)))
  })

  const handleGrab = useEffectEvent(stop)

  const handleResize = useEffectEvent(() => {
    const viewport = viewportRef.current
    if (viewport && !animation.current) write(getStop(viewport, index))
    paint()
  })

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    let frame = 0
    const requestPaint = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(handleScroll)
    }
    const handleWheel = (event: WheelEvent) => {
      // a vertical wheel scrolls the page, not the gallery
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) handleGrab()
    }

    paint()
    const observer = new ResizeObserver(handleResize)
    observer.observe(viewport)
    viewport.addEventListener('scroll', requestPaint, { passive: true })
    viewport.addEventListener('touchstart', handleGrab, { passive: true })
    viewport.addEventListener('wheel', handleWheel, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      viewport.removeEventListener('scroll', requestPaint)
      viewport.removeEventListener('touchstart', handleGrab)
      viewport.removeEventListener('wheel', handleWheel)
    }
  }, [viewportRef])

  useEffect(() => () => animation.current?.stop(), [])

  return scrollTo
}
