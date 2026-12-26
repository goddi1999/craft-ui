import { useEffect, useLayoutEffect, useRef } from 'react'
import { animate, useMotionValue } from 'motion/react'

import { springAt, widthOf } from './stretch-word.utils'

/**
 * Pulls a new word from the width of the old one to its own. The slot carries
 * the width, so the text after it moves along; the chip inside is scaled to
 * fill the slot. At rest neither has an inline style.
 */
export function useStretch(text: string, { enabled, speed }: { enabled: boolean; speed: number }) {
  const slotRef = useRef<HTMLSpanElement>(null)
  const chipRef = useRef<HTMLSpanElement>(null)
  // the width on screen; a new word picks it up with its speed when it interrupts
  const width = useMotionValue(0)

  useLayoutEffect(() => {
    const slot = slotRef.current
    const chip = chipRef.current
    if (!slot || !chip) return
    const natural = widthOf(chip)

    const draw = (next: number) => {
      slot.style.width = `${next}px`
      chip.style.transform = `scaleX(${next / natural})`
    }
    const settle = () => {
      slot.style.width = ''
      chip.style.transform = ''
      slot.dataset.state = 'idle'
      width.jump(natural)
    }

    const from = width.get()
    if (!enabled || !from || !natural || from === natural) return settle()

    // before the first paint, so the new word never shows at its own width
    draw(from)
    slot.dataset.state = 'stretching'
    animate(width, natural, { ...springAt(speed), onUpdate: draw, onComplete: settle })
  }, [text, enabled, speed, width])

  // a font loading in or a new text size changes the width at rest
  useEffect(() => {
    const chip = chipRef.current
    if (!chip) return
    const observer = new ResizeObserver(() => {
      if (!width.isAnimating()) width.jump(widthOf(chip))
    })
    observer.observe(chip)
    return () => {
      observer.disconnect()
      width.stop()
    }
  }, [width])

  return { slotRef, chipRef }
}
