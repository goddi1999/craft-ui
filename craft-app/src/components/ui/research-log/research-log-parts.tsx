import { ArrowUpRight, ChevronRight, Globe, Search } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import {
  COLLAPSE,
  ENTER,
  FOCUS_RING,
  INSTANT,
  MAX_MARKS,
  SHIMMER,
  STACK_OVERLAP,
  STACK_SIZE,
  SWAP,
} from './research-log.constants'
import { SiteMark } from './research-log-marks'
import type { ResearchSource, ResearchStep } from './research-log.types'
import { plural, uniqueMarks, type SourceMark } from './research-log.utils'

const RAIL = 'absolute left-[9.5px] w-px bg-foreground/12'

export function Shimmer({ reduced, children }: { reduced: boolean; children: ReactNode }) {
  if (reduced) return <span className="text-muted-foreground">{children}</span>
  return (
    <motion.span
      className="bg-clip-text text-transparent"
      style={{ backgroundImage: SHIMMER, backgroundSize: '250% 100%' }}
      initial={{ backgroundPosition: '100% 0' }}
      animate={{ backgroundPosition: '0% 0' }}
      transition={{ duration: 1.6, ease: 'linear', repeat: Infinity }}
    >
      {children}
    </motion.span>
  )
}

function Spinner() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-3 animate-spin text-foreground motion-reduce:animate-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="8" cy="8" r="6" className="opacity-20" />
      <path d="M8 2a6 6 0 0 1 6 6" />
    </svg>
  )
}

function StepDot({
  step,
  running,
  reduced,
}: {
  step: ResearchStep
  running: boolean
  reduced: boolean
}) {
  const Icon = step.icon ?? (step.query ? Search : Globe)
  const key = running ? 'running' : 'done'

  return (
    <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={key}
          className="col-start-1 row-start-1 grid size-5 place-items-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
          transition={reduced ? INSTANT : SWAP}
        >
          {running ? (
            <span className="grid size-5 place-items-center rounded-full bg-muted">
              <Spinner />
            </span>
          ) : step.brand ? (
            <SiteMark brand={step.brand} size={20} />
          ) : (
            <span className="grid size-5 place-items-center rounded-full bg-muted text-muted-foreground">
              <Icon className="size-3" strokeWidth={2.2} aria-hidden />
            </span>
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function StepItem({
  step,
  last,
  delay,
  reduced,
  defaultSourcesOpen,
}: {
  step: ResearchStep
  last: boolean
  delay: number
  reduced: boolean
  defaultSourcesOpen: boolean
}) {
  const running = step.status === 'running'
  const sources = !running && step.sources && step.sources.length > 0 ? step.sources : undefined

  return (
    <motion.li
      data-slot="research-log-step"
      data-status={running ? 'running' : 'done'}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ ...(reduced ? { duration: 0.15 } : ENTER), delay }}
    >
      <div className={cn('relative flex items-start gap-3', !sources && !last && 'pb-3.5')}>
        {!sources && !last && <span aria-hidden className={cn(RAIL, 'top-[26px] bottom-[2px]')} />}
        <StepDot step={step} running={running} reduced={reduced} />
        <div className="flex h-6 min-w-0 flex-1 items-center gap-2 text-[13px]">
          <span className="max-w-[65%] shrink-0 truncate font-medium text-foreground">
            {running ? <Shimmer reduced={reduced}>{step.label}</Shimmer> : step.label}
          </span>
          {step.query && (
            <span
              data-slot="research-log-query"
              className="flex min-w-0 items-center rounded-md bg-muted px-1.5 text-[12px] leading-5 text-muted-foreground"
            >
              <span aria-hidden>“</span>
              <span className="truncate">{step.query}</span>
              <span aria-hidden>”</span>
            </span>
          )}
          {step.meta && (
            <span className="ml-auto shrink-0 pl-1 text-[12px] text-muted-foreground tabular-nums">
              {step.meta}
            </span>
          )}
        </div>
      </div>
      {sources && (
        <SourcesBranch
          sources={sources}
          last={last}
          defaultOpen={defaultSourcesOpen}
          reduced={reduced}
        />
      )}
    </motion.li>
  )
}

function SourcesBranch({
  sources,
  last,
  defaultOpen,
  reduced,
}: {
  sources: ResearchSource[]
  last: boolean
  defaultOpen: boolean
  reduced: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const listId = useId()
  const marks = uniqueMarks(sources)

  return (
    <motion.div
      data-slot="research-log-sources"
      className={cn('relative pt-1.5', !last && 'pb-3.5')}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={reduced ? INSTANT : ENTER}
    >
      {/* the branch leaves the rail with a rounded elbow; the rail carries on below it */}
      <span
        aria-hidden
        className="absolute top-[2px] left-[9.5px] h-[18px] w-[19px] rounded-bl-[8px] border-b border-l border-foreground/12"
      />
      {!last && <span aria-hidden className={cn(RAIL, 'top-[12px] bottom-[2px]')} />}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'group ml-[30px] flex h-7 items-center gap-2 rounded-lg pr-1.5 pl-1.5 text-[12px] text-muted-foreground transition-[background-color,color,scale] duration-150 hover:bg-muted hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100',
          FOCUS_RING,
        )}
      >
        <MarkStack marks={marks} />
        <span className="tabular-nums">{plural(sources.length, 'source')}</span>
        <motion.span
          aria-hidden
          initial={false}
          animate={{ rotate: open ? 90 : 0 }}
          transition={reduced ? INSTANT : COLLAPSE}
          className="-ml-0.5"
        >
          <ChevronRight className="size-3.5" strokeWidth={2.2} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="list"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduced ? INSTANT : COLLAPSE}
            className="overflow-hidden"
          >
            <ul id={listId} className="ml-[30px] flex flex-col pt-1">
              {sources.map((source, i) => (
                <li key={`${source.domain}-${i}`}>
                  <SourceRow source={source} />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function SourceRow({ source }: { source: ResearchSource }) {
  const content = (
    <>
      <SiteMark brand={source.brand} domain={source.domain} size={16} />
      <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/85 transition-colors group-hover:text-foreground">
        {source.title}
      </span>
      <span className="max-w-[40%] shrink-0 truncate text-[11.5px] text-muted-foreground">
        {source.domain}
      </span>
    </>
  )
  const row = 'group flex items-center gap-2 rounded-lg px-1.5 py-1'

  if (!source.href) return <div className={row}>{content}</div>

  return (
    <a
      href={source.href}
      target="_blank"
      rel="noreferrer"
      className={cn(row, 'transition-colors duration-150 hover:bg-muted', FOCUS_RING)}
    >
      {content}
      <ArrowUpRight
        aria-hidden
        className="-ml-1 size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        strokeWidth={2.2}
      />
    </a>
  )
}

function MarkStack({ marks }: { marks: SourceMark[] }) {
  const shown = marks.slice(0, MAX_MARKS)
  const extra = marks.length - shown.length
  // the ring is cut from the surface behind, so it follows the row's hover fill
  const plate =
    'relative rounded-full ring-2 ring-card transition-[box-shadow] duration-150 group-hover:ring-muted'

  return (
    <span data-slot="research-log-stack" className="flex items-center">
      {shown.map((mark, i) => (
        <span
          key={mark.key}
          className={plate}
          style={{ zIndex: shown.length - i + 1, marginLeft: i === 0 ? 0 : -STACK_OVERLAP }}
        >
          <SiteMark brand={mark.brand} domain={mark.domain} size={STACK_SIZE} />
        </span>
      ))}
      {extra > 0 && (
        <span
          className={cn(
            plate,
            'flex items-center justify-center bg-[color-mix(in_oklab,var(--card),var(--foreground)_10%)] px-1 text-[10px] font-semibold text-muted-foreground tabular-nums',
          )}
          style={{ height: STACK_SIZE, minWidth: STACK_SIZE, marginLeft: -STACK_OVERLAP }}
        >
          +{extra}
        </span>
      )}
    </span>
  )
}
