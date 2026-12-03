import { useMotionValue, useMotionValueEvent } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

type PlaybackOptions = {
  /** The real video, when there is one. Without it the progress is faked over `duration`. */
  videoRef: RefObject<HTMLVideoElement | null>
  /** Whether `videoRef` points at a real video. */
  isVideo: boolean
  duration: number
  loop: boolean
  defaultProgress: number
  defaultPlaying: boolean
  onPlayingChange?: (playing: boolean) => void
}

/**
 * Play state and progress (0 to 1) for the player. With a video it follows the element; without
 * one it advances a fake clock every frame. Progress is a motion value so the scrubber moves
 * without re-rendering the screen; `second` is the whole second, for screen readers.
 */
export function usePlayback({
  videoRef,
  isVideo,
  duration,
  loop,
  defaultProgress,
  defaultPlaying,
  onPlayingChange,
}: PlaybackOptions) {
  const progress = useMotionValue(clamp(defaultProgress))
  const [playing, setPlayingState] = useState(defaultPlaying)
  const [videoLength, setLength] = useState(duration)
  const length = isVideo ? videoLength : duration
  const [second, setSecond] = useState(() => Math.floor(clamp(defaultProgress) * duration))
  const scrubbing = useRef(false)
  const changeRef = useRef(onPlayingChange)

  useEffect(() => {
    changeRef.current = onPlayingChange
  })

  const setPlaying = (next: boolean) => {
    setPlayingState(next)
    changeRef.current?.(next)
  }
  const setPlayingRef = useRef(setPlaying)
  useEffect(() => {
    setPlayingRef.current = setPlaying
  })

  useMotionValueEvent(progress, 'change', (value) => {
    const next = Math.floor(value * length)
    if (next !== second) setSecond(next)
  })

  // a real video: learn its length, start it where the scrubber is, stop at the end
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const onMeta = () => {
      if (!Number.isFinite(video.duration)) return
      setLength(video.duration)
      video.currentTime = progress.get() * video.duration
    }
    const onEnded = () => setPlayingRef.current(false)
    if (video.readyState >= 1) onMeta()
    video.addEventListener('loadedmetadata', onMeta)
    video.addEventListener('ended', onEnded)
    return () => {
      video.removeEventListener('loadedmetadata', onMeta)
      video.removeEventListener('ended', onEnded)
    }
  }, [videoRef, progress, isVideo])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) video.play().catch(() => setPlayingRef.current(false))
    else video.pause()
  }, [playing, videoRef, isVideo])

  // the clock: read the video, or advance the fake progress, once a frame while playing
  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const elapsed = (now - last) / 1000
      last = now
      const video = videoRef.current
      if (!scrubbing.current) {
        if (video) {
          if (video.duration) progress.set(video.currentTime / video.duration)
        } else {
          let next = progress.get() + elapsed / duration
          if (next >= 1) {
            if (loop) next %= 1
            else {
              next = 1
              setPlayingRef.current(false)
            }
          }
          progress.set(next)
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, duration, loop, progress, videoRef])

  const seek = (value: number) => {
    const next = clamp(value)
    progress.set(next)
    const video = videoRef.current
    if (video?.duration) video.currentTime = next * video.duration
  }

  const toggle = () => {
    // pressing play at the very end starts over
    if (!playing && progress.get() >= 1) seek(0)
    setPlaying(!playing)
  }

  return {
    progress,
    playing,
    toggle,
    seek,
    second,
    length,
    setScrubbing: (value: boolean) => {
      scrubbing.current = value
    },
  }
}
