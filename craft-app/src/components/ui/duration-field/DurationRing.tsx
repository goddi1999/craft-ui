import { useEffect } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

import { EASE_OUT } from './duration-field.constants'
import { ringShare } from './duration-field.utils'

const RADIUS = 7
const LENGTH = 2 * Math.PI * RADIUS

/** The minutes of the running hour as a ring. */
export function DurationRing({ total, growing }: { total: number; growing: boolean }) {
  const reduced = useReducedMotion()
  const shown = useMotionValue(total)
  const offset = useTransform(shown, (minutes) => LENGTH * (1 - ringShare(minutes, growing)))

  useEffect(() => {
    if (reduced) {
      shown.jump(total)
      return
    }
    const run = animate(shown, total, { duration: 0.3, ease: EASE_OUT })
    return () => run.stop()
  }, [total, reduced, shown])

  return (
    <svg viewBox="0 0 18 18" className="size-[18px] shrink-0 -rotate-90" aria-hidden="true">
      <g fill="none" stroke="var(--duration-accent)" strokeWidth="3.4">
        <circle cx="9" cy="9" r={RADIUS} strokeOpacity="0.35" />
        <motion.circle
          cx="9"
          cy="9"
          r={RADIUS}
          strokeDasharray={LENGTH}
          style={{ strokeDashoffset: offset }}
        />
      </g>
    </svg>
  )
}
