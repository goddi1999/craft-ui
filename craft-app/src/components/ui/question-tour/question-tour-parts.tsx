import { motion, useReducedMotion } from 'motion/react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

import {
  CARD_ENTER,
  CARD_ENTER_SCALE,
  CARD_HEIGHT,
  PRESS,
  PRESS_SCALE,
  STACK_DIM,
  STACK_LEVELS,
  STACK_SCALE,
  STACK_Y,
} from './question-tour.constants'

/** A button that squeezes while pressed. */
export function Press({ className, transition, ...props }: ComponentProps<typeof motion.button>) {
  const reduce = useReducedMotion()
  return (
    <motion.button
      type="button"
      whileTap={reduce ? undefined : { scale: PRESS_SCALE, transition: PRESS }}
      transition={transition ?? PRESS}
      className={cn('cursor-pointer disabled:cursor-default', className)}
      {...props}
    />
  )
}

/** Grows from its centre into place when its step opens. */
export function GrowIn({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, scale: reduce ? 1 : CARD_ENTER_SCALE }}
      animate={{ opacity: 1, scale: 1 }}
      transition={CARD_ENTER}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * The top card of a small deck: two cards wait behind it, and the card itself grows from its
 * centre into place when its step opens.
 */
export function DeckCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="relative w-full pb-8">
      {STACK_LEVELS.map((level) => (
        <span
          key={level}
          aria-hidden
          className={cn('absolute inset-x-0 top-0 rounded-3xl bg-muted', CARD_HEIGHT)}
          style={{
            transform: `translateY(${level * STACK_Y}px) scale(${1 - level * STACK_SCALE})`,
          }}
        >
          <span
            // light themes need far less shade to read as a stack
            className="absolute inset-0 rounded-[inherit] bg-black [--shade:0.3] dark:[--shade:1]"
            style={{ opacity: `calc(${level * STACK_DIM} * var(--shade))` }}
          />
        </span>
      ))}
      <GrowIn className={cn('relative', CARD_HEIGHT, className)}>{children}</GrowIn>
    </div>
  )
}
