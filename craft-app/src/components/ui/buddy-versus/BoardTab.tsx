import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { TAB_FADE, TAB_SPRING, URGENT_SECONDS } from './buddy-versus.constants'
import type { VersusPhase } from './buddy-versus.types'
import { toClock } from './buddy-versus.utils'

type BoardTabProps = {
  /** Seconds left, or null when the match has no clock. */
  seconds: number | null
  phase: VersusPhase
  /** Number of the round, or null when there is only one. */
  round: number | null
  /** The edge of the card it is tucked behind. */
  edge: 'top' | 'bottom'
  reduced: boolean
  /** Where it sits on that edge. */
  className?: string
}

/**
 * The tab of a scoreboard: round and clock while they play, then which round is over, and "Full
 * time" at the end. The clock ticks without any motion; only a new phase springs the tab to its
 * new width.
 */
export function BoardTab({ seconds, phase, round, edge, reduced, className }: BoardTabProps) {
  const running = phase === 'running'
  const urgent = running && seconds !== null && seconds <= URGENT_SECONDS
  const roundName = round === null ? null : `Round ${round}`
  const time = seconds === null ? null : toClock(seconds)
  const text = {
    running: [roundName, time].filter(Boolean).join(' · ') || 'Live',
    'round-over': `${roundName} over`,
    over: 'Full time',
  }[phase]
  const hidden = { opacity: 0, filter: reduced ? 'blur(0px)' : 'blur(4px)' }

  return (
    <div className={cn('absolute', className)}>
      <motion.div
        layout={!reduced}
        transition={TAB_SPRING}
        data-slot="versus-tab"
        data-state={phase}
        style={{ borderRadius: 16 }}
        className={cn(
          'flex h-10 overflow-hidden px-4 text-sm leading-5 font-semibold tabular-nums transition-colors duration-200',
          edge === 'top' ? 'items-start pt-1.5' : 'items-end pb-1.5',
          running ? 'bg-muted' : 'bg-foreground text-background',
          urgent && 'text-destructive',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={phase}
            layout={reduced ? false : 'position'}
            role={running && time ? 'timer' : undefined}
            className="whitespace-nowrap"
            initial={hidden}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={hidden}
            transition={TAB_FADE}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
