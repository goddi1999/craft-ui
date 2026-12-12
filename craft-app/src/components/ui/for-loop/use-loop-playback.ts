import { useEffect, useState } from 'react'

import type { ForLoopRun } from './for-loop.types'
import { lineDelay } from './for-loop.utils'

/** Reveals a run's lines one at a time; with reduced motion they all show at once. */
export function useLoopPlayback(speed: number, reduced: boolean) {
  const [run, setRun] = useState<ForLoopRun | null>(null)
  const [shown, setShown] = useState(0)

  const total = run?.lines.length ?? 0
  useEffect(() => {
    if (!run || shown >= total) return
    const timer = window.setTimeout(() => setShown((count) => count + 1), lineDelay(speed, total))
    return () => window.clearTimeout(timer)
  }, [run, shown, total, speed])

  const play = (next: ForLoopRun) => {
    setRun(next)
    setShown(reduced ? next.lines.length : 0)
  }
  const clear = () => {
    setRun(null)
    setShown(0)
  }

  const running = run !== null && shown < total
  // the value of i on the line printed last, while it is still printing
  const current = running && shown > 0 ? run.lines[shown - 1] : running ? run.start : null
  return { run, shown, running, current, play, clear }
}
