import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'

import { DIGIT, EASE_OUT } from './duration-field.constants'

const ROLL: Variants = {
  enter: (growing: boolean) => ({ transform: `translateY(${growing ? 60 : -60}%)`, opacity: 0 }),
  rest: { transform: 'translateY(0%)', opacity: 1 },
  leave: (growing: boolean) => ({ transform: `translateY(${growing ? -60 : 60}%)`, opacity: 0 }),
}
const FADE: Variants = { enter: { opacity: 0 }, rest: { opacity: 1 }, leave: { opacity: 0 } }

/** Digits that roll one by one: up from below when the time grows, down from above when not. */
export function RollingDigits({ text, growing }: { text: string; growing: boolean }) {
  const reduced = useReducedMotion()

  return text.split('').map((digit, index) => {
    const place = text.length - index
    return (
      <span key={place} className="relative inline-grid justify-center" style={{ width: DIGIT }}>
        <AnimatePresence initial={false} custom={growing}>
          <motion.span
            key={digit}
            custom={growing}
            variants={reduced ? FADE : ROLL}
            initial="enter"
            animate="rest"
            exit="leave"
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="col-start-1 row-start-1"
          >
            {digit}
          </motion.span>
        </AnimatePresence>
      </span>
    )
  })
}
