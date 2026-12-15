import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react'

import { DIGIT_ROLL, INSTANT, TICK_BASE } from './ruler-dial.constants'
import { tickAt } from './ruler-dial.utils'

type RulerTickProps = {
  slot: number
  position: MotionValue<number>
  min: number
  max: number
}

export function RulerTick({ slot, position, min, max }: RulerTickProps) {
  const x = useTransform(position, (latest) => tickAt(slot, latest, min, max).x)
  const y = useTransform(position, (latest) => tickAt(slot, latest, min, max).y)
  const opacity = useTransform(position, (latest) => tickAt(slot, latest, min, max).opacity)
  return <motion.line x1={x} x2={x} y1={y} y2={TICK_BASE} opacity={opacity} />
}

type RulerReadoutProps = {
  text: string
  /** 1 when the value went up, -1 when it went down. */
  direction: number
}

/** The value on the needle. Only the digits that change roll, blurring as they go. */
export function RulerReadout({ text, direction }: RulerReadoutProps) {
  const reduced = useReducedMotion() === true
  return (
    <span aria-hidden className="flex">
      {[...text].map((digit, index) => (
        <span key={text.length - index} className="relative inline-flex w-[1ch] justify-center">
          <AnimatePresence initial={false} custom={direction}>
            <motion.span
              key={digit}
              custom={direction}
              variants={{
                enter: (way: number) => ({
                  opacity: 0,
                  filter: 'blur(3px)',
                  transform: `translateY(${way * 60}%)`,
                }),
                rest: { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0%)' },
                leave: (way: number) => ({
                  opacity: 0,
                  filter: 'blur(3px)',
                  transform: `translateY(${way * -60}%)`,
                }),
              }}
              initial="enter"
              animate="rest"
              exit="leave"
              transition={reduced ? INSTANT : DIGIT_ROLL}
              className="absolute"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
          <span className="invisible">0</span>
        </span>
      ))}
    </span>
  )
}
