import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * A stand-in media clock: `time` advances in real time while `playing` and not `held`, and stops
 * at `duration`. `seek` moves it from event handlers.
 */
export function usePlayback(duration: number, defaultTime: number, defaultPlaying: boolean, held: boolean) {
  const [time, setTime] = useState(() => Math.min(defaultTime, duration))
  const [playing, setPlaying] = useState(defaultPlaying)
  const timeRef = useRef(time)

  const seek = useCallback((next: number) => {
    timeRef.current = next
    setTime(next)
  }, [])

  useEffect(() => {
    if (!playing || held) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const next = Math.min(duration, timeRef.current + (now - last) / 1000)
      last = now
      timeRef.current = next
      setTime(next)
      if (next >= duration) {
        setPlaying(false)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, held, duration])

  const togglePlaying = useCallback(() => {
    // playing from the very end starts over
    if (!playing && timeRef.current >= duration) {
      timeRef.current = 0
      setTime(0)
    }
    setPlaying(!playing)
    return !playing
  }, [playing, duration])

  return { time, playing, seek, togglePlaying }
}
