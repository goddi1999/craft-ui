import { motion, useReducedMotion } from 'motion/react'
import { useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { EASE_OUT, PAGE_DURATION, PAGE_SLIDE } from './day-rings.constants'
import type { DayRingsProps } from './day-rings.types'
import { dateFormats, pageCount, pageSlice, ringColor, toDate } from './day-rings.utils'
import { DayRing, PageButton } from './day-rings-parts'

/**
 * Daily progress toward a goal as a row of rings, one per day, today last. Each ring draws its
 * share of the goal on load; the chevrons page back through earlier days.
 */
export function DayRings({
  days,
  goal,
  title = 'Practice time',
  unit = 'min',
  pageSize = 7,
  color = 'blue',
  locale,
  className,
  style,
  ...props
}: DayRingsProps) {
  const reduceMotion = useReducedMotion() === true
  const [page, setPage] = useState(0)
  // -1: the page came from the left (earlier), 1: from the right (later), 0: first render
  const [enterFrom, setEnterFrom] = useState(0)

  const pages = pageCount(days.length, pageSize)
  const current = Math.min(page, pages - 1)
  const visible = pageSlice(days, current, pageSize).map((entry) => ({
    ...entry,
    date: toDate(entry.date),
  }))
  const formats = dateFormats(locale)
  const today = days.at(-1)
  const first = visible.at(0)
  const last = visible.at(-1)

  const summary =
    current === 0 || !first || !last
      ? `${today?.value ?? 0} of ${goal} ${unit} today`
      : formats.range.formatRange(first.date, last.date)

  const goTo = (next: number) => {
    setEnterFrom(next > current ? -1 : 1)
    setPage(next)
  }

  const slide = enterFrom !== 0 && !reduceMotion

  return (
    <section
      aria-label={title}
      data-slot="day-rings"
      className={cn('w-full max-w-xl rounded-[28px] bg-muted/60 px-5 pt-4 pb-5', className)}
      style={{ '--day-ring': ringColor(color), ...style } as CSSProperties}
      {...props}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h3 className="m-0 truncate text-lg font-medium tracking-tight">{title}</h3>
        <div className="flex shrink-0 items-center gap-1">
          <p
            aria-live="polite"
            className="m-0 mr-1 text-sm text-muted-foreground tabular-nums"
          >
            {summary}
          </p>
          {pages > 1 && (
            <>
              <PageButton
                direction="earlier"
                disabled={current >= pages - 1}
                onClick={() => goTo(current + 1)}
              />
              <PageButton
                direction="later"
                disabled={current === 0}
                onClick={() => goTo(current - 1)}
              />
            </>
          )}
        </div>
      </header>

      <motion.ol
        key={current}
        initial={slide ? { opacity: 0, transform: `translateX(${enterFrom * PAGE_SLIDE}px)` } : false}
        animate={{ opacity: 1, transform: 'translateX(0px)' }}
        transition={{ duration: PAGE_DURATION, ease: EASE_OUT }}
        className="m-0 grid list-none gap-2 p-0"
        style={{ gridTemplateColumns: `repeat(${pageSize}, minmax(0, 1fr))` }}
      >
        {/* the oldest page can be short: keep it right-aligned under the same columns */}
        {Array.from({ length: pageSize - visible.length }, (_, index) => (
          <li
            key={`pad-${index}`}
            aria-hidden
          />
        ))}
        {visible.map((entry, index) => (
          <DayRing
            key={entry.date.toDateString()}
            date={entry.date}
            value={entry.value}
            goal={goal}
            unit={unit}
            isToday={current === 0 && entry === last}
            order={index}
            reduceMotion={reduceMotion}
            formats={formats}
          />
        ))}
      </motion.ol>
    </section>
  )
}
