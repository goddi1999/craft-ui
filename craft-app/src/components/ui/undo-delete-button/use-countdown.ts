import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * A one-second countdown. `start()` begins at `seconds`; `onDone` fires once it runs out and the
 * count goes back to `null`. `stop()` drops it without firing.
 */
export function useCountdown(seconds: number, tickMs: number, onDone: () => void) {
  const [remaining, setRemaining] = useState<number | null>(null)

  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })

  useEffect(() => {
    if (remaining === null) return
    const timer = setTimeout(() => {
      if (remaining <= 1) {
        setRemaining(null)
        doneRef.current()
      } else {
        setRemaining(remaining - 1)
      }
    }, tickMs)
    return () => clearTimeout(timer)
  }, [remaining, tickMs])

  const start = useCallback(() => setRemaining(seconds), [seconds])
  const stop = useCallback(() => setRemaining(null), [])

  return { remaining, start, stop }
}
