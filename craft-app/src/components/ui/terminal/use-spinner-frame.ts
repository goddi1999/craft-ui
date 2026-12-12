import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

import { TERMINAL_SPINNERS } from './terminal.constants'
import type { TerminalSpinnerType } from './terminal.types'

/** The current frame of a spinner. Reduced motion holds the first frame. */
export function useSpinnerFrame(type: TerminalSpinnerType, active = true) {
  const { frames, interval } = TERMINAL_SPINNERS[type]
  const reduced = useReducedMotion() === true
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!active || reduced) return
    const timer = window.setInterval(() => setTick((count) => count + 1), interval)
    return () => window.clearInterval(timer)
  }, [active, reduced, interval])

  return frames[reduced ? 0 : tick % frames.length]
}
