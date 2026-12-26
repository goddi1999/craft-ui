import { useEffect, useState } from 'react'

/**
 * Counts a match down in seconds. It only runs while `running`, and starts again from `duration`
 * with every new `round`. Without a duration there is no clock: it returns null.
 */
export function useMatchClock(duration: number | undefined, running: boolean, round: number) {
  const [clock, setClock] = useState({ round, duration, left: duration ?? 0 })
  const current =
    clock.round === round && clock.duration === duration
      ? clock
      : { round, duration, left: duration ?? 0 }
  if (current !== clock) setClock(current)

  const ticking = duration !== undefined && running && current.left > 0
  useEffect(() => {
    if (!ticking) return
    const timer = window.setInterval(
      () => setClock((now) => ({ ...now, left: Math.max(0, now.left - 1) })),
      1000,
    )
    return () => window.clearInterval(timer)
  }, [ticking])

  return duration === undefined ? null : current.left
}
