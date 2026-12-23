import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

import type { Side, VersusChange } from './buddy-versus.types'
import { toPointsLabel } from './buddy-versus.utils'

type PointsPopProps = {
  change: VersusChange
  side: Side
  /** The edge it grows from. */
  align: 'left' | 'right'
  reduced: boolean
  className?: string
}

/** What the last change was worth: it comes up for a moment and floats away. */
export function PointsPop({ change, side, align, reduced, className }: PointsPopProps) {
  const points = change.points[side]
  return (
    <AnimatePresence>
      {points !== null ? (
        <motion.span
          key={change.count}
          aria-hidden
          className={cn(
            'absolute top-0 rounded-full bg-foreground font-semibold whitespace-nowrap text-background tabular-nums',
            align === 'left' ? 'left-0' : 'right-0',
            className,
          )}
          initial={{ opacity: 0, transform: 'translateY(40%) scale(0.9)' }}
          animate={{
            opacity: [0, 1, 1, 0],
            transform: reduced
              ? 'translateY(0%) scale(1)'
              : [
                  'translateY(30%) scale(0.9)',
                  'translateY(0%) scale(1)',
                  'translateY(-20%) scale(1)',
                  'translateY(-50%) scale(1)',
                ],
          }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.9, times: [0, 0.15, 0.7, 1], ease: 'easeOut' }}
        >
          {points === 0 ? 'Full' : toPointsLabel(points)}
        </motion.span>
      ) : null}
    </AnimatePresence>
  )
}
