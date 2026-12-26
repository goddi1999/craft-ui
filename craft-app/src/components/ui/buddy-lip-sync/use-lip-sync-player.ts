import { useMotionValue } from 'motion/react'
import { useEffect, useState } from 'react'

import { clamp } from './buddy-lip-sync.utils'

type PlayerOptions = {
  /** Seconds. */
  duration: number
  loop: boolean
  /** A sound that sets the time while it plays. */
  audio: HTMLAudioElement | null
}

/**
 * The clock of the editor. The time is a motion value, so that the playhead and the mouth move
 * without React rendering sixty times a second.
 */
export function useLipSyncPlayer({ duration, loop, audio }: PlayerOptions) {
  const time = useMotionValue(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      let next = audio ? audio.currentTime : time.get() + (now - last) / 1000
      last = now
      if (next >= duration || audio?.ended) {
        next = loop ? 0 : duration
        if (!loop) setPlaying(false)
        if (audio && loop) {
          audio.currentTime = 0
          void audio.play().catch(() => setPlaying(false))
        }
      }
      time.set(next)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, duration, loop, audio, time])

  const seek = (seconds: number) => {
    const next = clamp(seconds, 0, duration)
    time.set(next)
    if (audio) audio.currentTime = next
  }
  const pause = () => {
    audio?.pause()
    setPlaying(false)
  }
  const play = () => {
    if (time.get() >= duration - 0.05) seek(0)
    if (audio) void audio.play().catch(() => setPlaying(false))
    setPlaying(true)
  }

  return { time, playing, play, pause, seek, toggle: () => (playing ? pause() : play()) }
}
