import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  BLUR_FROM,
  EASE_IN,
  EASE_OUT,
  ENTER_DURATION,
  EXIT_DURATION,
  EXIT_STAGGER,
  INDENT_EM,
  STAGGER,
  TEXT_SHADOW,
} from './blur-stack-title.constants'
import type { BlurStackTitleProps } from './blur-stack-title.types'

type Timing = { delay: number; stagger: number; reduced: boolean }

// blur and opacity only: the line never moves, so the eye stays on the word
const LINE: Variants = {
  hidden: ({ reduced }: Timing) => ({
    opacity: 0,
    filter: reduced ? 'blur(0px)' : `blur(${BLUR_FROM}px)`,
  }),
  shown: ({ delay, stagger, reduced, index }: Timing & { index: number }) => ({
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      duration: reduced ? 0.16 : ENTER_DURATION,
      delay: delay + index * stagger,
      ease: EASE_OUT,
    },
  }),
  gone: ({ reduced, index }: Timing & { index: number }) => ({
    opacity: 0,
    filter: reduced ? 'blur(0px)' : `blur(${BLUR_FROM}px)`,
    transition: { duration: reduced ? 0.16 : EXIT_DURATION, delay: index * EXIT_STAGGER, ease: EASE_IN },
  }),
}

/**
 * Stacked title lines that sharpen out of a blur one after another and blur away top first.
 * Toggle `show` to play the exit; change the `key` to replay the entrance.
 */
export function BlurStackTitle({
  lines,
  show = true,
  delay = 0,
  stagger = STAGGER,
  indent = INDENT_EM,
  onExitComplete,
  className,
}: BlurStackTitleProps) {
  const reduced = useReducedMotion() ?? false
  const label = lines.join(' ')

  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {show && (
        <motion.h2
          key="title"
          data-slot="blur-stack-title"
          aria-label={label}
          initial="hidden"
          animate="shown"
          exit="gone"
          className={cn(
            'm-0 flex w-max flex-col font-black uppercase leading-[.9] tracking-[-.02em] text-white',
            className,
          )}
          style={{ textShadow: TEXT_SHADOW }}
        >
          {lines.map((line, index) => (
            <motion.span
              key={`${line}-${index}`}
              aria-hidden="true"
              className="block whitespace-nowrap will-change-[filter,opacity]"
              style={{ marginLeft: `${index * indent}em` }}
              variants={LINE}
              custom={{ delay, stagger, reduced, index }}
            >
              {line}
            </motion.span>
          ))}
        </motion.h2>
      )}
    </AnimatePresence>
  )
}
