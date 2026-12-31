import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { MEDIA_DELAY, SLIDE_DURATION } from './highlights-carousel.constants'
import { HighlightsContext } from './highlights-carousel.context'
import './highlights-carousel.css'
import type { HighlightsCarouselProps, HighlightsStatus } from './highlights-carousel.types'
import { useHighlightsClock } from './use-highlights-clock'
import { useHighlightsScroll } from './use-highlights-scroll'

/** The section: it holds the state, and its parts are laid out inside. */
export function HighlightsCarousel({
  labels,
  duration = SLIDE_DURATION,
  autoPlay = true,
  onIndexChange,
  className,
  ...props
}: HighlightsCarouselProps) {
  const id = useId()
  const rootRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const mediaTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const prefersReducedMotion = useReducedMotion() ?? false

  const [index, setIndex] = useState(0)
  const [mediaIndex, setMediaIndex] = useState(0)
  // null until the viewer or the clock decides: then autoplay does
  const [chosenStatus, setChosenStatus] = useState<HighlightsStatus | null>(null)
  const [isHeld, setIsHeld] = useState(false)
  const [round, setRound] = useState(0)

  const isRevealed = useInView(rootRef, { once: true, margin: '0px 0px -15% 0px' })
  const isActive = useInView(viewportRef, { amount: 0.5 })
  const status = chosenStatus ?? (autoPlay && !prefersReducedMotion ? 'playing' : 'paused')

  const select = (next: number) => {
    setIndex(next)
    if (next !== index) onIndexChange?.(next)
  }

  const handleSwipe = (next: number) => {
    clearTimeout(mediaTimer.current)
    setChosenStatus('paused')
    select(next)
    setMediaIndex(next)
  }

  const scrollTo = useHighlightsScroll({
    rootRef,
    viewportRef,
    index,
    prefersReducedMotion,
    onSwipe: handleSwipe,
  })

  const slideTo = (next: number) => {
    setIsHeld(false)
    select(next)
    scrollTo(next)
    clearTimeout(mediaTimer.current)
    const delay = prefersReducedMotion ? 0 : MEDIA_DELAY
    mediaTimer.current = setTimeout(() => setMediaIndex(next), delay)
  }

  const goTo = (next: number) => {
    if (next === index) return
    setChosenStatus('paused')
    slideTo(next)
  }

  const toggle = () => {
    const isPlaying = status === 'playing'
    setIsHeld(isPlaying)
    setChosenStatus(isPlaying ? 'paused' : 'playing')
    if (status !== 'ended') return
    setRound(round + 1)
    slideTo(0)
  }

  const handleTimeUp = () => {
    if (index < labels.length - 1) slideTo(index + 1)
    else setChosenStatus('ended')
  }

  useHighlightsClock({
    viewportRef,
    fillRef,
    index,
    round,
    duration,
    isRunning: status === 'playing' && isActive,
    onTimeUp: handleTimeUp,
  })

  useEffect(() => () => clearTimeout(mediaTimer.current), [])

  return (
    <HighlightsContext
      value={{
        id,
        labels,
        index,
        mediaIndex,
        status,
        isActive,
        isHeld,
        viewportRef,
        fillRef,
        goTo,
        toggle,
      }}
    >
      <section
        ref={rootRef}
        data-slot="highlights-carousel"
        data-revealed={isRevealed ? '' : undefined}
        className={cn(
          'highlights-carousel @container relative w-full bg-(--highlights-background) text-(--highlights-foreground) antialiased',
          // the system font; the tracking of each text size is tuned for it
          '[font-family:system-ui,-apple-system,"Helvetica_Neue",Arial,sans-serif]',
          className,
        )}
        {...props}
      />
    </HighlightsContext>
  )
}
