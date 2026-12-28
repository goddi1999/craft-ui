import './status-tag.css'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { SIZES, STATUSES, TONES } from './status-tag.constants'
import type { StatusTagEdge, StatusTagLook, StatusTagProps } from './status-tag.types'
import { StatusBadge } from './StatusBadge'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const GROW = { type: 'spring', duration: 0.4, bounce: 0 } as const

/** The line around the pill. All of them are there, so one can fade into the next. */
function Edge({ edge }: { edge: StatusTagEdge }) {
  const layer = 'pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200'

  return (
    <>
      <span
        className={cn(layer, 'border-[1.5px] border-(--mark)/35', edge !== 'solid' && 'opacity-0')}
      />
      <svg className={cn(layer, 'size-full overflow-visible', edge !== 'dashed' && 'opacity-0')}>
        <rect
          x="1"
          y="1"
          rx="999"
          fill="none"
          stroke="var(--mark)"
          strokeOpacity={0.5}
          strokeWidth="1.5"
          strokeDasharray="5 5"
          strokeLinecap="round"
          style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }}
        />
      </svg>
      {edge === 'beam' && (
        <span className={cn(layer, 'status-tag-rim overflow-hidden bg-(--mark)/25')}>
          <span className="absolute inset-x-0 top-1/2 aspect-square -translate-y-1/2">
            <span className="status-tag-beam absolute inset-0 bg-[conic-gradient(transparent_0_8%,var(--mark)_26%,transparent_44%)]" />
          </span>
        </span>
      )}
    </>
  )
}

/** The width of the label in px, so the pill can grow to it. */
function useLabelWidth() {
  const sizer = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number>()

  useEffect(() => {
    const element = sizer.current
    if (!element) return
    const observer = new ResizeObserver(() => setWidth(element.offsetWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return { sizer, width }
}

/** A pill that says where something stands, and turns into the next status in place. */
export function StatusTag({
  status,
  label,
  size = 'md',
  announce = false,
  className,
  ...props
}: StatusTagProps) {
  const look: StatusTagLook = STATUSES[status]
  const text = label ?? look.label
  const reduced = useReducedMotion()
  const { sizer, width } = useLabelWidth()
  const shift = reduced ? 0 : 0.35

  return (
    <span
      data-slot="status-tag"
      data-status={status}
      className={cn(
        'relative inline-flex shrink-0 items-center rounded-full bg-(--ground) font-medium whitespace-nowrap text-(--ink) transition-colors duration-200',
        SIZES[size].pill,
        TONES[look.tone],
        className,
      )}
      {...props}
    >
      <Edge edge={look.edge ?? 'none'} />
      <StatusBadge status={status} look={look} className={SIZES[size].badge} />
      <span className="sr-only" role={announce ? 'status' : undefined}>
        {text}
      </span>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ width: width ?? 'auto' }}
        transition={reduced ? { duration: 0 } : GROW}
        className="status-tag-label relative grid"
      >
        <span ref={sizer} className="invisible col-start-1 row-start-1 w-max">
          {text}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={text}
            className={cn('absolute top-[0.4em] left-0 w-max', look.busy && 'status-tag-shine')}
            initial={{ opacity: 0, transform: `translateY(${shift}em)` }}
            animate={{
              opacity: 1,
              transform: 'translateY(0em)',
              transition: { duration: 0.2, delay: 0.09, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              transform: `translateY(${-shift}em)`,
              transition: { duration: 0.11, ease: EASE_OUT },
            }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  )
}
