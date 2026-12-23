import { animate, useMotionValue } from 'motion/react'
import { useEffect } from 'react'

import { NUDGE_PX } from './spatial-notes.constants'
import type { SpatialNote } from './spatial-notes.types'
import type { CardTarget } from './spatial-notes.utils'

type CardMotionOptions = {
  note: SpatialNote
  /** Where Tidy wants this card; a new object animates it there. */
  target: CardTarget | null
  tilt: boolean
  reduced: boolean
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Where one card sits on the board: its position and angle, Tidy's spring, arrow-key nudges. */
export function useCardMotion({ note, target, tilt, reduced }: CardMotionOptions) {
  const angle = tilt && note.rotate ? note.rotate : 0
  const x = useMotionValue(note.x)
  const y = useMotionValue(note.y)
  const rotate = useMotionValue(angle)

  useEffect(() => {
    rotate.set(angle)
  }, [angle, rotate])

  useEffect(() => {
    if (!target) return
    const spring = reduced
      ? { duration: 0 }
      : ({ type: 'spring', duration: 0.5, bounce: 0.15 } as const)
    const controls = [
      animate(x, target.x, spring),
      animate(y, target.y, spring),
      animate(rotate, target.rotate, spring),
    ]
    return () => controls.forEach((control) => control.stop())
  }, [target, reduced, x, y, rotate])

  /** Moves the card one step for an arrow key. Returns false for any other key. */
  const nudge = (key: string, far: boolean) => {
    const arrow = ARROWS[key]
    if (!arrow) return false
    const step = far ? NUDGE_PX * 4 : NUDGE_PX
    // keyboard moves are instant: an animation would lag behind held keys
    x.set(x.get() + arrow[0] * step)
    y.set(y.get() + arrow[1] * step)
    return true
  }

  return { x, y, rotate, nudge }
}
