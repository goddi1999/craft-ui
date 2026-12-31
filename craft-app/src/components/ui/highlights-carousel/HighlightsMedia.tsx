import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { useHighlights, useHighlightsCardIndex } from './highlights-carousel.context'
import type { HighlightsImageProps, HighlightsVideoProps } from './highlights-carousel.types'

const COVER = 'absolute inset-0 size-full object-cover'

export function HighlightsImage({ className, ...props }: HighlightsImageProps) {
  return (
    <img
      data-slot="highlights-image"
      draggable={false}
      decoding="async"
      className={cn(COVER, className)}
      {...props}
    />
  )
}

/**
 * A silent clip. It plays once when its card is the chosen one, stands on its last frame, and
 * goes back to the start when the next card takes over. For another clip on phones, pass
 * `source` elements with `media` as children instead of `src`.
 */
export function HighlightsVideo({ fallback, className, ...props }: HighlightsVideoProps) {
  const { mediaIndex, status, isActive, isHeld } = useHighlights()
  const index = useHighlightsCardIndex()
  const ref = useRef<HTMLVideoElement>(null)
  const [hasFailed, setHasFailed] = useState(false)

  const isCurrent = index === mediaIndex
  const mayRun = isCurrent && isActive && !isHeld
  const isPlaying = status === 'playing'

  useEffect(() => {
    const video = ref.current
    if (!video) return
    // a source reports its own error, and the browser may still try the next one
    const handleError = () => {
      setTimeout(() => {
        if (video.error || video.networkState === video.NETWORK_NO_SOURCE) setHasFailed(true)
      })
    }
    video.addEventListener('error', handleError, true)
    return () => video.removeEventListener('error', handleError, true)
  }, [])

  useEffect(() => {
    if (ref.current && !isCurrent) ref.current.currentTime = 0
  }, [isCurrent])

  useEffect(() => {
    const video = ref.current
    if (!video || !mayRun) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // under reduced motion only the play button starts a clip
    if (video.ended || (reduced && !isPlaying)) return
    // the browser may refuse, for example in low power mode: the first frame stays then
    video.play().catch(() => {})
    return () => video.pause()
  }, [mayRun, isPlaying])

  if (hasFailed && fallback) return fallback

  return (
    <video
      ref={ref}
      data-slot="highlights-video"
      muted
      playsInline
      preload={Math.abs(index - mediaIndex) <= 1 ? 'auto' : 'metadata'}
      className={cn(COVER, className)}
      {...props}
    />
  )
}
