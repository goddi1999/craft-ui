import { ChevronDown } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'

import { cn } from '@/lib/utils'

import { COLLAPSE, FOCUS_RING, INSTANT, STAGGER } from './research-log.constants'
import { Shimmer, StepItem } from './research-log-parts'
import type { ResearchLogProps } from './research-log.types'
import { formatDuration, plural } from './research-log.utils'
import { useBatchStart } from './use-batch-start'

/**
 * The research trail of an AI agent: each search it ran and page it opened,
 * joined by a rail, with the sources behind each step stacked as site marks.
 */
export function ResearchLog({
  steps,
  status,
  duration,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  defaultSourcesOpen = false,
  className,
  ...props
}: ResearchLogProps) {
  const reduced = useReducedMotion() ?? false
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  const listId = useId()
  const batchStart = useBatchStart(steps.length)

  const running =
    (status ?? (steps.some((step) => step.status === 'running') ? 'running' : 'done')) === 'running'
  const searches = steps.filter((step) => step.query).length
  const sources = steps.reduce((total, step) => total + (step.sources?.length ?? 0), 0)
  const title = running
    ? 'Researching'
    : duration === undefined
      ? 'Researched'
      : `Researched for ${formatDuration(duration)}`
  const counts = [
    searches > 0 && plural(searches, 'search', 'searches'),
    sources > 0 && plural(sources, 'source'),
  ].filter(Boolean)

  function handleToggle() {
    const next = !open
    if (openProp === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  return (
    <div
      data-slot="research-log"
      data-status={running ? 'running' : 'done'}
      className={cn(
        'w-full rounded-2xl bg-card p-2 text-card-foreground ring-1 ring-border',
        className,
      )}
      {...props}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={handleToggle}
        className={cn(
          'group flex w-full items-center gap-1.5 rounded-xl px-2 py-1.5 text-left text-[13px] transition-colors duration-150 hover:bg-muted/60',
          FOCUS_RING,
        )}
      >
        <span className="shrink-0 font-medium text-foreground">
          {running ? <Shimmer reduced={reduced}>{title}</Shimmer> : title}
        </span>
        {counts.length > 0 && (
          <span className="min-w-0 truncate text-muted-foreground tabular-nums">
            · {counts.join(' · ')}
          </span>
        )}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduced ? INSTANT : COLLAPSE}
          className="shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
        >
          <ChevronDown className="size-3.5" strokeWidth={2.2} />
        </motion.span>
      </button>
      {/* stays mounted while closed, so reopening never replays the step entrances */}
      <motion.div
        id={listId}
        inert={!open}
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={reduced ? INSTANT : COLLAPSE}
        className="overflow-hidden"
      >
        <ol aria-busy={running} aria-label="Research steps" className="px-2 pt-2 pb-1.5">
          {steps.map((step, i) => (
            <StepItem
              key={step.id}
              step={step}
              last={i === steps.length - 1}
              delay={Math.max(0, i - batchStart) * STAGGER}
              reduced={reduced}
              defaultSourcesOpen={defaultSourcesOpen}
            />
          ))}
        </ol>
      </motion.div>
    </div>
  )
}
