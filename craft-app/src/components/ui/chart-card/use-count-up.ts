import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/** Eases from the last shown number to `target` (600 ms, strong ease-out); instant under reduced motion. */
export function useCountUp(target: number, duration = 0.6) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const from = useRef(target)

  useEffect(() => {
    if (reduced) {
      from.current = target
      return
    }
    const controls = animate(from.current, target, {
      duration,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (latest) => {
        from.current = latest
        setShown(latest)
      },
    })
    return () => controls.stop()
  }, [target, duration, reduced])

  return reduced ? target : shown
}
