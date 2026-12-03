import { useCallback, useRef } from 'react'

import { falloff } from './swatch-ramp.utils'

type LiftOptions = {
  step: number
  threshold: number
  travel: number
  rotate: number
  reduced: boolean
}

/**
 * Lifts the cards around a pointer position by writing their transforms straight to the DOM:
 * this runs on every pointer move, so it skips React renders. Pass `null` to settle them all.
 */
export function useRampLift({ step, threshold, travel, rotate, reduced }: LiftOptions) {
  const cards = useRef<(HTMLElement | null)[]>([])
  const labels = useRef<(HTMLElement | null)[]>([])

  const lift = useCallback(
    (x: number | null) => {
      cards.current.forEach((card, index) => {
        if (!card) return
        // distance to the visible slice of this card, not to its (mostly covered) middle
        const centre = index * step + step / 2
        // reduced motion: only the swatch under the pointer rises, without tilt
        const amount =
          x === null ? 0 : reduced ? (Math.abs(x - centre) <= step / 2 ? 1 : 0) : falloff(x - centre, threshold)
        const angle = reduced ? 0 : rotate * amount
        card.style.transform = `translateY(${(-travel * amount).toFixed(2)}px) rotate(${angle.toFixed(2)}deg)`
        const label = labels.current[index]
        if (label) label.style.opacity = String(Math.max(0, amount * 1.6 - 0.6).toFixed(3))
      })
    },
    [step, threshold, travel, rotate, reduced],
  )

  return { cards, labels, lift }
}
