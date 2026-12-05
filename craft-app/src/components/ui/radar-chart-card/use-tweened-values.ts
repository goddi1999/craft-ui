import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { EASE_OUT } from './radar-chart-card.constants'

const sameShape = (a: number[][], b: number[][]) =>
  a.length === b.length && a.every((row, index) => row.length === b[index].length)

/** Morphs every series from its last shown values to new ones (500 ms), so periods blend into each other. */
export function useTweenedValues(target: number[][]) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const from = useRef(target)
  const key = JSON.stringify(target)

  useEffect(() => {
    const goal = JSON.parse(key) as number[][]
    const start = from.current
    const controls = animate(0, 1, {
      duration: reduced ? 0 : 0.5,
      ease: EASE_OUT,
      onUpdate: (progress) => {
        const next = goal.map((row, i) =>
          row.map((value, j) => {
            const origin = start[i]?.[j] ?? 0
            return origin + (value - origin) * progress
          }),
        )
        from.current = next
        setShown(next)
      },
    })
    return () => controls.stop()
  }, [key, reduced])

  // A new axis count draws straight away rather than mixing shapes for a frame.
  return reduced || !sameShape(shown, target) ? target : shown
}
