import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, Undo2 } from 'lucide-react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './pull-to-unsend.constants'

type PullHintProps = { isShown: boolean; isArmed: boolean; pull: string; release: string }

/** Says what the pull will do: first how to go on, then that letting go is enough. */
export function PullHint({ isShown, isArmed, pull, release }: PullHintProps) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 grid h-6 place-items-center text-xs font-medium"
    >
      <AnimatePresence initial={false}>
        {isShown && (
          <motion.span
            key={isArmed ? 'release' : 'pull'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: EASE_OUT }}
            className={cn(
              'col-start-1 row-start-1 flex items-center gap-1.5',
              isArmed ? 'text-(--sent-text)' : 'text-muted-foreground',
            )}
          >
            {isArmed ? (
              <span className="grid size-4 place-items-center rounded-full bg-(--sent) text-white">
                <Undo2 className="size-2.5" strokeWidth={3} />
              </span>
            ) : (
              <ArrowDown className="size-3.5" strokeWidth={2.2} />
            )}
            {isArmed ? release : pull}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
