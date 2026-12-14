import { useEffect, useRef } from 'react'

/** Calls `onTick` every `interval` ms while `enabled`. The latest `onTick` is always used. */
export function useAutoplay(onTick: () => void, interval: number, enabled: boolean) {
  const tick = useRef(onTick)

  useEffect(() => {
    tick.current = onTick
  })

  useEffect(() => {
    if (!enabled || interval <= 0) return
    const timer = window.setInterval(() => tick.current(), interval)
    return () => window.clearInterval(timer)
  }, [enabled, interval])
}
