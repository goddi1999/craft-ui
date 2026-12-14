import { useEffect, useEffectEvent } from 'react'

/**
 * Calls `onTick` once `interval` ms have passed, and again after each change of `step`, so a
 * manual change restarts the wait. Does nothing while `enabled` is false.
 */
export function useAutoplay(enabled: boolean, interval: number, step: number, onTick: () => void) {
  const tick = useEffectEvent(onTick)

  useEffect(() => {
    if (!enabled) return
    const id = window.setTimeout(() => tick(), interval)
    return () => window.clearTimeout(id)
  }, [enabled, interval, step])
}
