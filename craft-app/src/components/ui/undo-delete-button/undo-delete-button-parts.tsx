import { AnimatePresence, motion } from 'motion/react'

import { DIGIT_DURATION, EASE_OUT, LABEL_BLUR } from './undo-delete-button.constants'

/** A two-digit counter where only the digits that change roll in from above through a blur. */
export function CountdownDigits({ value, reduced }: { value: number; reduced: boolean }) {
  const digits = String(Math.max(0, value)).padStart(2, '0').split('')
  return (
    <span className="flex tabular-nums" aria-hidden="true">
      {digits.map((digit, place) => (
        <span key={place} className="relative inline-grid overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={digit}
              className="col-start-1 row-start-1"
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translateY(-70%)', filter: `blur(${LABEL_BLUR / 2}px)` }
              }
              animate={{ opacity: 1, transform: 'translateY(0%)', filter: 'blur(0px)' }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translateY(70%)', filter: `blur(${LABEL_BLUR / 2}px)` }
              }
              transition={{ duration: DIGIT_DURATION, ease: EASE_OUT }}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

/** The trash glyph drawn small enough to sit in the 24 px disc. */
export function TrashGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3" fill="currentColor">
      <path d="M6.2 1.5h3.6c.4 0 .7.3.7.7v.6h2.6c.4 0 .7.3.7.7s-.3.7-.7.7H2.9a.7.7 0 0 1 0-1.4h2.6v-.6c0-.4.3-.7.7-.7Z" />
      <path d="M3.7 5.3h8.6l-.6 7.6c-.1 1-.9 1.6-1.8 1.6H6.1c-1 0-1.7-.7-1.8-1.6l-.6-7.6Zm2.6 2c-.3 0-.6.3-.5.6l.2 4.2c0 .3.3.5.6.5s.5-.3.5-.6l-.2-4.2c0-.3-.3-.5-.6-.5Zm3.4 0c-.3 0-.6.2-.6.5l-.2 4.2c0 .3.2.6.5.6s.6-.2.6-.5l.2-4.2c0-.3-.2-.6-.5-.6Z" />
    </svg>
  )
}
