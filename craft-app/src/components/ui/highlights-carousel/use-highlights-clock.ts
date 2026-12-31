import { useEffect, useEffectEvent, useRef } from 'react'
import type { RefObject } from 'react'

import { MEDIA_DELAY } from './highlights-carousel.constants'

type HighlightsClockOptions = {
  viewportRef: RefObject<HTMLDivElement | null>
  /** The bar inside the chosen dot. */
  fillRef: RefObject<HTMLSpanElement | null>
  index: number
  /** Counts the replays, so that the clock starts anew on the same slide too. */
  round: number
  duration: number
  isRunning: boolean
  /** The slide has had its time, and its clip has ended. */
  onTimeUp: () => void
}

// the bar waits a moment outside the dot, so that the change is over before it shows
const FILL_KEYFRAMES = [
  { transform: 'translateX(-101%)' },
  { transform: 'translateX(-101%)', offset: 0.13 },
  { transform: 'translateX(0)' },
]

/**
 * The fill of the chosen dot is the clock: the browser runs it, it stops in place, and nothing
 * renders while it runs.
 */
export function useHighlightsClock({
  viewportRef,
  fillRef,
  index,
  round,
  duration,
  isRunning,
  onTimeUp,
}: HighlightsClockOptions) {
  const clock = useRef<Animation | null>(null)

  const report = useEffectEvent((slide: number) => {
    if (isRunning && slide === index) onTimeUp()
  })

  const handleFinish = useEffectEvent(() => {
    const card = viewportRef.current?.querySelector(`[data-index="${index}"]`)
    const clip = card?.querySelector('video')
    // a clip that is longer than the slide may finish first
    const isWaiting = clip && !clip.paused && !clip.ended && !clip.loop
    if (isWaiting) clip.addEventListener('ended', () => report(index), { once: true })
    else report(index)
  })

  // a slide that arrives by itself only counts from the middle of the change on
  const getEndDelay = useEffectEvent(() => (isRunning && index > 0 ? MEDIA_DELAY : 0))

  useEffect(() => {
    const animation = new Animation(
      new KeyframeEffect(fillRef.current, FILL_KEYFRAMES, {
        duration,
        endDelay: getEndDelay(),
        fill: 'both',
      }),
    )
    animation.onfinish = handleFinish
    clock.current = animation
    return () => animation.cancel()
  }, [index, round, duration, fillRef])

  useEffect(() => {
    const animation = clock.current
    // play() on a finished clock would start it again
    if (!animation || animation.playState === 'finished') return
    if (isRunning) animation.play()
    else animation.pause()
  }, [index, round, duration, isRunning])
}
