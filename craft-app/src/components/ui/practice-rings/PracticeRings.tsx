import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import {
  PRACTICE_RINGS_COLORS,
  RING_FILL_S,
  RING_LENGTH,
  RING_RADIUS,
  RING_SIZE,
  RING_STAGGER_S,
  RING_STROKE,
} from './practice-rings.constants'
import type { PracticeRingsProps } from './practice-rings.types'
import {
  datesEnding,
  dayOfMonth,
  goalProgress,
  localToday,
  rangeLabel,
  weekdayLabel,
} from './practice-rings.utils'

/**
 * Days as rings that fill toward a daily goal, today at the right edge. The arrows page back
 * through earlier weeks; each page slides in and its rings fill one after another.
 */
export function PracticeRings({
  minutesByDate,
  goalMinutes,
  today = localToday(),
  color = 'blue',
  pageSize = 7,
  maxPages = 8,
  title = 'Practice time',
  onPageChange,
  className,
}: PracticeRingsProps) {
  const reduced = useReducedMotion() ?? false
  const [page, setPage] = useState(0)
  // Which way the last page turn went: 1 = back in time (slides in from the left).
  const [direction, setDirection] = useState(1)

  const dates = datesEnding(today, pageSize, page * pageSize)
  const stroke = `oklch(${PRACTICE_RINGS_COLORS[color].value})`
  const todayMinutes = Math.floor(minutesByDate[today] ?? 0)

  function handlePageChange(next: number) {
    setDirection(next > page ? 1 : -1)
    setPage(next)
    onPageChange?.(next)
  }

  return (
    <section
      aria-label={title}
      className={cn('flex flex-col gap-3 rounded-3xl bg-muted/60 p-4 sm:p-5', className)}
    >
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-[15px] font-medium">{title}</h2>
        <p className="m-0 text-xs text-muted-foreground tabular-nums">
          {todayMinutes} of {goalMinutes} min today
        </p>
      </header>

      <div className="relative overflow-hidden">
        <AnimatePresence
          initial={false}
          mode="popLayout"
          custom={direction}
        >
          <motion.ol
            key={page}
            custom={direction}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 24 }}
            transition={{ duration: reduced ? 0.1 : 0.25, ease: 'easeOut' }}
            className="m-0 flex list-none justify-between gap-1 p-0"
          >
            {dates.map((date, index) => {
              const minutes = minutesByDate[date] ?? 0
              const progress = goalProgress(minutes, goalMinutes)
              const isToday = date === today
              const target = RING_LENGTH * (1 - progress)
              return (
                <li
                  key={date}
                  aria-label={`${weekdayLabel(date)} ${dayOfMonth(date)}: ${Math.floor(minutes)} of ${goalMinutes} min`}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                >
                  <span
                    className={cn(
                      'text-xs font-medium',
                      isToday ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {weekdayLabel(date)}
                  </span>
                  <span className="relative grid w-full max-w-12 place-items-center">
                    {/* Scales down in narrow containers so seven rings always fit. */}
                    <svg
                      viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                      className="aspect-square h-auto w-full -rotate-90"
                      aria-hidden
                    >
                      <circle
                        cx={RING_SIZE / 2}
                        cy={RING_SIZE / 2}
                        r={RING_RADIUS}
                        fill="none"
                        strokeWidth={RING_STROKE}
                        className="stroke-foreground/10"
                      />
                      {progress > 0 && (
                        <motion.circle
                          cx={RING_SIZE / 2}
                          cy={RING_SIZE / 2}
                          r={RING_RADIUS}
                          fill="none"
                          strokeWidth={RING_STROKE}
                          strokeLinecap="round"
                          stroke={stroke}
                          strokeDasharray={RING_LENGTH}
                          initial={{ strokeDashoffset: reduced ? target : RING_LENGTH }}
                          animate={{ strokeDashoffset: target }}
                          transition={{
                            duration: reduced ? 0 : RING_FILL_S,
                            delay: reduced ? 0 : 0.1 + index * RING_STAGGER_S,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      )}
                    </svg>
                    <span
                      className={cn(
                        'absolute text-[15px] tabular-nums',
                        isToday || progress === 1 ? 'font-semibold' : 'text-muted-foreground',
                      )}
                    >
                      {dayOfMonth(date)}
                    </span>
                  </span>
                </li>
              )
            })}
          </motion.ol>
        </AnimatePresence>
      </div>

      <nav
        aria-label="Weeks"
        className="flex items-center gap-1"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Earlier days"
          disabled={page >= maxPages - 1}
          onClick={() => handlePageChange(page + 1)}
          className="rounded-full"
        >
          <ChevronLeft />
        </Button>
        <p
          aria-live="polite"
          className="m-0 min-w-0 flex-1 text-center text-xs text-muted-foreground tabular-nums"
        >
          {page === 0 ? 'This week' : rangeLabel(dates[0], dates[dates.length - 1])}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Later days"
          disabled={page === 0}
          onClick={() => handlePageChange(page - 1)}
          className="rounded-full"
        >
          <ChevronRight />
        </Button>
      </nav>
    </section>
  )
}
