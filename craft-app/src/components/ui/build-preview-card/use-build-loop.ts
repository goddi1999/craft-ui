import { useEffect, useState } from 'react'

import { HOLD_CODE_MS, LINE_MS, PAUSE_EMPTY_MS, SLIDE_S } from './build-preview-card.constants'
import type { BuildPhase } from './build-preview-card.types'

// with reduced motion nothing types; each side simply holds this long
const STILL_MS = 3200

/**
 * Drives the loop: type `steps` tokens one at a time, hold, show the preview for `previewMs`,
 * slide back empty, start again. Timers only run while `playing`.
 */
export function useBuildLoop(
  steps: { newLine: boolean }[],
  tokenMs: number,
  previewMs: number,
  playing: boolean,
  reduced: boolean,
) {
  const [phase, setPhase] = useState<BuildPhase>('typing')
  const [count, setCount] = useState(0)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (!playing) return
    let timer: ReturnType<typeof setTimeout>
    if (phase === 'typing') {
      if (reduced) {
        timer = setTimeout(() => setPhase('preview'), STILL_MS)
      } else if (count < steps.length) {
        const delay = count > 0 && steps[count].newLine ? tokenMs + LINE_MS : tokenMs
        timer = setTimeout(() => setCount((current) => current + 1), delay)
      } else {
        timer = setTimeout(() => setPhase('preview'), HOLD_CODE_MS)
      }
    } else if (phase === 'preview') {
      timer = setTimeout(
        () => {
          setPhase('returning')
          setCount(0)
        },
        reduced ? STILL_MS : previewMs,
      )
    } else {
      timer = setTimeout(
        () => {
          setPhase('typing')
          setCycle((current) => current + 1)
        },
        reduced ? 0 : SLIDE_S * 1000 + PAUSE_EMPTY_MS,
      )
    }
    return () => clearTimeout(timer)
  }, [phase, count, playing, reduced, steps, tokenMs, previewMs])

  return { phase, count: reduced ? steps.length : count, cycle }
}
