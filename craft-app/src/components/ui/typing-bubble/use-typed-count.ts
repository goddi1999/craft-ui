import { useEffect, useState } from 'react'

/**
 * Counts from 0 to `length`, one step every `charMs`, after `startDelay`. Shows everything at
 * once when `skip`. Counts once per mount: change the component's `key` to type again.
 */
export function useTypedCount(length: number, charMs: number, startDelay: number, skip: boolean) {
  const [count, setCount] = useState(0)
  const done = skip || count >= length

  useEffect(() => {
    // re-runs when `done` flips, and the cleanup stops the ticking
    if (done) return
    let timer: ReturnType<typeof setInterval> | undefined
    const start = setTimeout(() => {
      timer = setInterval(() => setCount((current) => current + 1), charMs)
    }, startDelay)
    return () => {
      clearTimeout(start)
      clearInterval(timer)
    }
  }, [charMs, startDelay, done])

  return skip ? length : Math.min(count, length)
}
